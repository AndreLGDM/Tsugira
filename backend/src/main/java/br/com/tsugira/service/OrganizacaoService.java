package br.com.tsugira.service;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.AnaliseOrganizacaoResponse;
import br.com.tsugira.dto.AprovacaoRequest;
import br.com.tsugira.dto.CadastroOrganizacaoRequest;
import br.com.tsugira.dto.DecisaoResponse;
import br.com.tsugira.dto.OrganizacaoRequest;
import br.com.tsugira.dto.OrganizacaoResponse;
import br.com.tsugira.dto.RejeicaoRequest;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.ConferenciaAprovacao;
import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.Municipio;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.DecisaoOrganizacaoRepository;
import br.com.tsugira.repository.OrganizacaoRepository;
import br.com.tsugira.repository.UsuarioRepository;

@Service
public class OrganizacaoService {

    private static final String NAO_ENCONTRADA = "Organização não encontrada.";
    private static final String JA_ANALISADA = "Esta organização já foi analisada.";
    // as 8 primeiras posições do CNPJ são a raiz da empresa; as filiais mudam só a ordem e o dígito (RS-52)
    private static final int TAMANHO_DA_RAIZ = 8;

    private final OrganizacaoRepository organizacaoRepository;
    private final DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final UsuarioService usuarioService;
    private final MunicipioService municipioService;
    private final Clock clock;

    public OrganizacaoService(OrganizacaoRepository organizacaoRepository,
            DecisaoOrganizacaoRepository decisaoOrganizacaoRepository, UsuarioRepository usuarioRepository,
            UsuarioService usuarioService, MunicipioService municipioService, Clock clock) {
        this.organizacaoRepository = organizacaoRepository;
        this.decisaoOrganizacaoRepository = decisaoOrganizacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.usuarioService = usuarioService;
        this.municipioService = municipioService;
        this.clock = clock;
    }

    /** RF-02 / CA-5: usuário e organização na mesma transação; qualquer falha desfaz os dois. */
    @Transactional
    public OrganizacaoResponse cadastrar(CadastroOrganizacaoRequest request) {
        // RS-16: o nome é conferido depois de normalizado e antes de criar o usuário
        String nome = nomeValido(request.organizacao().nome(), "organizacao.nome");
        Organizacao organizacao = new Organizacao();
        // RS-57: a cidade é conferida na lista antes de criar o responsável
        definirCidade(organizacao, request.organizacao(), "organizacao.");
        Usuario responsavel;
        try {
            // RS-12: o perfil do pedido nunca é lido
            responsavel = usuarioService.criarUsuario(request.responsavel(), Perfil.ORGANIZACAO);
        } catch (CampoInvalidoException e) {
            // as chaves de campos seguem o corpo enviado
            throw new CampoInvalidoException("responsavel." + e.getCampo(), e.getMessage());
        }
        organizacao.setUsuario(responsavel);
        organizacao.setStatus(StatusOrganizacao.PENDENTE);
        organizacao.setCriadoEm(LocalDateTime.now(clock));
        preencher(organizacao, request.organizacao(), nome);
        return OrganizacaoResponse.de(organizacaoRepository.save(organizacao)).semCnpj();
    }

    @Transactional(readOnly = true)
    public OrganizacaoResponse buscarMinha(Long usuarioId) {
        return OrganizacaoResponse.de(daSessao(usuarioId));
    }

    @Transactional
    public OrganizacaoResponse atualizarMinha(OrganizacaoRequest request, Long usuarioId) {
        Organizacao organizacao = daSessao(usuarioId);
        String nome = nomeValido(request.nome(), "nome");
        // RS-35: o status vem do banco; aprovada aceita o nome de mesma chave, sem trocar o gravado, e recusa outro
        if (organizacao.getStatus() == StatusOrganizacao.APROVADA) {
            if (!TextoNormalizado.chaveDeComparacao(nome).equals(TextoNormalizado.chaveDeComparacao(organizacao.getNome()))) {
                throw new CampoInvalidoException("nome", "O nome não pode ser alterado depois da aprovação.");
            }
            nome = organizacao.getNome();
        }
        definirCidade(organizacao, request, "");
        preencher(organizacao, request, nome);
        // RS-48: toda edição aceita é datada, mesmo com valores iguais aos gravados
        organizacao.setEditadoEm(LocalDateTime.now(clock));
        // RS-15: rejeitada que salva volta para análise; aprovada continua aprovada
        if (organizacao.getStatus() == StatusOrganizacao.REJEITADA) {
            organizacao.setStatus(StatusOrganizacao.PENDENTE);
            organizacao.setMotivoRejeicao(null);
        }
        return OrganizacaoResponse.de(organizacaoRepository.save(organizacao));
    }

    @Transactional(readOnly = true)
    public Page<OrganizacaoResponse> listar(StatusOrganizacao status, boolean contaExcluida, Pageable pageable) {
        // RS-26: o sort do cliente é descartado; a ordem é sempre a do id
        Pageable pagina = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by("id"));
        // RF-08 / CA-33: "conta excluída" ignora o status, que continua valendo no histórico da organização
        Page<Organizacao> organizacoes = contaExcluida ? organizacaoRepository.findByUsuarioIsNull(pagina)
                : status == null ? organizacaoRepository.findByUsuarioIsNotNull(pagina)
                : organizacaoRepository.findByStatusAndUsuarioIsNotNull(status, pagina);
        // uma consulta por página, nunca uma por organização
        Map<Long, DecisaoOrganizacao> ultimas = ultimasDecisoes(organizacoes.map(Organizacao::getId).getContent());
        return organizacoes.map(organizacao -> OrganizacaoResponse.de(organizacao, ultimas.get(organizacao.getId())));
    }

    /**
     * RS-15, RS-52: depois do 404, a observação aparada, a caixa do CNPJ sozinha, a caixa do CNPJ sem CNPJ, o status, a
     * versão e, por último, o selo de outra organização sobre o mesmo CNPJ; nada é gravado antes.
     */
    @Transactional
    public OrganizacaoResponse aprovar(Long id, AprovacaoRequest request, Long usuarioId) {
        Organizacao organizacao = comResponsavel(id);
        String observacao = UsuarioService.aparar(request.observacao());
        if (observacao.length() < 10 || observacao.length() > 500) {
            throw new CampoInvalidoException("observacao", "A observação deve ter de 10 a 500 caracteres.");
        }
        Set<ConferenciaAprovacao> conferencias = request.conferencias().stream().map(ConferenciaAprovacao::valueOf)
                .collect(Collectors.toSet());
        boolean conferiuCnpj = conferencias.contains(ConferenciaAprovacao.CNPJ_CONFERIDO);
        if (conferiuCnpj && conferencias.size() == 1) {
            throw new CampoInvalidoException("conferencias", "Marque pelo menos um item além do CNPJ.");
        }
        if (conferiuCnpj && organizacao.getCnpj() == null) {
            throw new CampoInvalidoException("conferencias", "Esta organização não informou CNPJ.");
        }
        exigirPendente(organizacao);
        if (!request.versao().equals(organizacao.getVersao())) {
            throw new ConflitoException("Os dados da organização mudaram. Confira de novo.");
        }
        if (conferiuCnpj) {
            exigirCnpjSemSelo(organizacao);
        }
        DecisaoOrganizacao registro = decidir(organizacao, StatusOrganizacao.APROVADA, null, usuarioId);
        registro.setObservacao(observacao);
        registro.setConferencias(conferencias);
        return gravar(organizacao, registro);
    }

    /** RF-08 / CA-34: só a PENDENTE ou a APROVADA é rejeitada. */
    @Transactional
    public OrganizacaoResponse rejeitar(Long id, RejeicaoRequest request, Long usuarioId) {
        // RS-23: o motivo só com U+00A0 passa no @NotBlank; vale como vazio
        if (TextoNormalizado.normalizar(request.motivo()).isEmpty()) {
            throw new CampoInvalidoException("motivo", "Informe o motivo da rejeição.");
        }
        Organizacao organizacao = comResponsavel(id);
        if (organizacao.getStatus() == StatusOrganizacao.REJEITADA) {
            throw new ConflitoException(JA_ANALISADA);
        }
        return gravar(organizacao, decidir(organizacao, StatusOrganizacao.REJEITADA, request.motivo(), usuarioId));
    }

    /** RS-15: o ADMIN lê o histórico de qualquer organização que exista, até a que ficou sem responsável (ADR-036). */
    @Transactional(readOnly = true)
    public List<DecisaoResponse> listarDecisoes(Long id) {
        if (!organizacaoRepository.existsById(id)) {
            throw new NaoEncontradoException(NAO_ENCONTRADA);
        }
        List<DecisaoOrganizacao> decisoes = decisaoOrganizacaoRepository
                .findByOrganizacaoIdOrderByDecididoEmDescIdDesc(id);
        // uma consulta para os nomes de todos os autores; do autor, só o nome (RS-22)
        Map<Long, String> nomes = usuarioRepository
                .findAllById(decisoes.stream().map(DecisaoOrganizacao::getAutorId).distinct().toList()).stream()
                .collect(Collectors.toMap(Usuario::getId, Usuario::getNome));
        return decisoes.stream().map(decisao -> DecisaoResponse.de(decisao, nomes.get(decisao.getAutorId()))).toList();
    }

    @Transactional(readOnly = true)
    public AnaliseOrganizacaoResponse consultarAnalise(Long id) {
        Organizacao organizacao = comResponsavel(id);
        DecisaoOrganizacao ultima = ultimasDecisoes(List.of(id)).get(id);
        // RS-48: a chave do nome, dos dois lados; a consulta traz as outras de qualquer status e com ou sem responsável
        String chave = TextoNormalizado.chaveDeComparacao(organizacao.getNome());
        List<Organizacao> repetidas = organizacaoRepository.findByIdNotOrderByIdAsc(id).stream()
                .filter(outra -> TextoNormalizado.chaveDeComparacao(outra.getNome()).equals(chave)).toList();
        // RS-52: o aviso conta toda organização da mesma raiz, em qualquer status e com ou sem responsável
        List<Organizacao> mesmaRaiz = organizacao.getCnpj() == null ? List.of()
                : organizacaoRepository.findByCnpjStartingWithAndIdNotOrderByIdAsc(raizDe(organizacao), id);
        return AnaliseOrganizacaoResponse.de(organizacao, ultima, repetidas, mesmaRaiz);
    }

    private Organizacao daSessao(Long usuarioId) {
        return organizacaoRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADA));
    }

    /** Organização sem responsável (conta excluída) não é analisada nem decidida (ADR-014). */
    private Organizacao comResponsavel(Long id) {
        return organizacaoRepository.findByIdAndUsuarioIsNotNull(id)
                .orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADA));
    }

    private Map<Long, DecisaoOrganizacao> ultimasDecisoes(List<Long> organizacaoIds) {
        if (organizacaoIds.isEmpty()) {
            return Map.of();
        }
        return decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(organizacaoIds).stream()
                .collect(Collectors.toMap(d -> d.getOrganizacao().getId(), Function.identity()));
    }

    /** RS-15: muda o status e monta o registro; autor e data vêm da sessão e do relógio, a cópia vem da entidade lida, nunca do corpo. */
    private DecisaoOrganizacao decidir(Organizacao organizacao, StatusOrganizacao decisao, String motivo, Long autorId) {
        organizacao.setStatus(decisao);
        organizacao.setMotivoRejeicao(motivo);

        DecisaoOrganizacao registro = new DecisaoOrganizacao();
        registro.setOrganizacao(organizacao);
        registro.setDecisao(decisao);
        registro.setMotivo(motivo);
        registro.setAutorId(autorId);
        registro.setDecididoEm(LocalDateTime.now(clock));
        registro.setNome(organizacao.getNome());
        registro.setDescricao(organizacao.getDescricao());
        registro.setCidade(organizacao.getCidade());
        registro.setUf(organizacao.getUf());
        registro.setLink(organizacao.getLink());
        registro.setCnpj(organizacao.getCnpj());
        return registro;
    }

    private static void exigirPendente(Organizacao organizacao) {
        if (organizacao.getStatus() != StatusOrganizacao.PENDENTE) {
            throw new ConflitoException(JA_ANALISADA);
        }
    }

    private static String raizDe(Organizacao organizacao) {
        return organizacao.getCnpj().substring(0, TAMANHO_DA_RAIZ);
    }

    /** RS-52 (SG-9): só a organização com responsável, com a última decisão conferindo o selo sobre o mesmo número, segura o CNPJ. */
    private void exigirCnpjSemSelo(Organizacao organizacao) {
        List<Organizacao> iguais = organizacaoRepository
                .findByCnpjStartingWithAndIdNotOrderByIdAsc(raizDe(organizacao), organizacao.getId()).stream()
                .filter(outra -> organizacao.getCnpj().equals(outra.getCnpj()) && outra.getUsuario() != null).toList();
        if (iguais.isEmpty()) {
            return;
        }
        Map<Long, DecisaoOrganizacao> ultimas = ultimasDecisoes(iguais.stream().map(Organizacao::getId).toList());
        iguais.stream().filter(outra -> ultimas.containsKey(outra.getId())
                && ultimas.get(outra.getId()).confereCnpj(outra.getCnpj())).findFirst().ifPresent(outra -> {
                    throw new ConflitoException("Este CNPJ já foi conferido para outra organização: " + outra.getNome()
                            + ". Confira os dados antes de aprovar.");
                });
    }

    /** RS-15: saveAndFlush faz a falha de versão aparecer aqui; quem perdeu a corrida recebe o 409 e não deixa registro. */
    private OrganizacaoResponse gravar(Organizacao organizacao, DecisaoOrganizacao registro) {
        try {
            organizacaoRepository.saveAndFlush(organizacao);
        } catch (OptimisticLockingFailureException e) {
            throw new ConflitoException(JA_ANALISADA);
        }
        decisaoOrganizacaoRepository.save(registro);
        return OrganizacaoResponse.de(organizacao);
    }

    /** RS-16: normaliza o nome e confere vazio, de 2 a 120 caracteres e ao menos uma letra; o DTO só limitou o valor bruto. */
    private static String nomeValido(String bruto, String campo) {
        String nome = TextoNormalizado.normalizar(bruto);
        if (nome.isEmpty()) {
            throw new CampoInvalidoException(campo, "Informe o nome da organização.");
        }
        int tamanho = nome.codePointCount(0, nome.length());
        if (tamanho < 2 || tamanho > 120) {
            throw new CampoInvalidoException(campo, "O nome deve ter de 2 a 120 caracteres.");
        }
        if (nome.codePoints().noneMatch(Character::isLetter)) {
            throw new CampoInvalidoException(campo, "Escreva o nome com pelo menos uma letra.");
        }
        return nome;
    }

    /**
     * RS-16, RS-57, IB-2: o ponto único da conferência da cidade (cadastro e edição); só grava na entidade depois de
     * conferir. Dado antigo sem mudança passa por buscar e nunca responde 400; o resto, por resolver.
     */
    private void definirCidade(Organizacao organizacao, OrganizacaoRequest dados, String prefixoDoCampo) {
        String cidade = TextoNormalizado.normalizar(dados.cidade());
        if (cidade.isEmpty()) {
            throw new CampoInvalidoException(prefixoDoCampo + "cidade", "Informe a cidade.");
        }
        Uf uf = Uf.valueOf(dados.uf());
        Municipio municipio;
        if (organizacao.getCodigoIbge() == null && uf == organizacao.getUf()
                && TextoNormalizado.chaveDeComparacao(cidade).equals(TextoNormalizado.chaveDeComparacao(organizacao.getCidade()))) {
            Optional<Municipio> achado = municipioService.buscar(uf, cidade);
            if (achado.isEmpty()) {
                return;
            }
            municipio = achado.get();
        } else {
            try {
                municipio = municipioService.resolver(uf, cidade);
            } catch (CampoInvalidoException e) {
                throw new CampoInvalidoException(prefixoDoCampo + e.getCampo(), e.getMessage());
            }
        }
        organizacao.setCidade(municipio.getNome());
        organizacao.setUf(uf);
        organizacao.setCodigoIbge(municipio.getCodigo());
    }

    private static void preencher(Organizacao organizacao, OrganizacaoRequest dados, String nome) {
        organizacao.setNome(nome);
        organizacao.setDescricao(dados.descricao());
        // link vazio é o mesmo que sem link
        organizacao.setLink(dados.link() == null || dados.link().isEmpty() ? null : dados.link());
        // RS-52: repetido não é recusado nem revelado
        organizacao.setCnpj(Organizacao.normalizarCnpj(dados.cnpj()));
    }
}
