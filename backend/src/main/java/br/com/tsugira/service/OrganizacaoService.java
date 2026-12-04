package br.com.tsugira.service;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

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

    private final OrganizacaoRepository organizacaoRepository;
    private final DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final UsuarioService usuarioService;
    private final Clock clock;

    public OrganizacaoService(OrganizacaoRepository organizacaoRepository,
            DecisaoOrganizacaoRepository decisaoOrganizacaoRepository, UsuarioRepository usuarioRepository,
            UsuarioService usuarioService, Clock clock) {
        this.organizacaoRepository = organizacaoRepository;
        this.decisaoOrganizacaoRepository = decisaoOrganizacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.usuarioService = usuarioService;
        this.clock = clock;
    }

    /** RF-02 / CA-5: usuário e organização na mesma transação; qualquer falha desfaz os dois. */
    @Transactional
    public OrganizacaoResponse cadastrar(CadastroOrganizacaoRequest request) {
        // RS-16: o nome é conferido depois de normalizado e antes de criar o usuário
        String nome = nomeValido(request.organizacao().nome(), "organizacao.nome");
        Usuario responsavel;
        try {
            // RS-12: o perfil do pedido nunca é lido
            responsavel = usuarioService.criarUsuario(request.responsavel(), Perfil.ORGANIZACAO);
        } catch (CampoInvalidoException e) {
            // as chaves de campos seguem o corpo enviado
            throw new CampoInvalidoException("responsavel." + e.getCampo(), e.getMessage());
        }
        Organizacao organizacao = new Organizacao();
        organizacao.setUsuario(responsavel);
        organizacao.setStatus(StatusOrganizacao.PENDENTE);
        organizacao.setCriadoEm(LocalDateTime.now(clock));
        preencher(organizacao, request.organizacao(), nome);
        return OrganizacaoResponse.de(organizacaoRepository.save(organizacao));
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
    public Page<OrganizacaoResponse> listar(StatusOrganizacao status, Pageable pageable) {
        // RS-26: o sort do cliente é descartado; a ordem é sempre a do id
        Pageable pagina = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by("id"));
        Page<Organizacao> organizacoes = status == null
                ? organizacaoRepository.findByUsuarioIsNotNull(pagina)
                : organizacaoRepository.findByStatusAndUsuarioIsNotNull(status, pagina);
        // uma consulta por página, nunca uma por organização
        Map<Long, DecisaoOrganizacao> ultimas = ultimasDecisoes(organizacoes.map(Organizacao::getId).getContent());
        return organizacoes.map(organizacao -> OrganizacaoResponse.de(organizacao, ultimas.get(organizacao.getId())));
    }

    /** RS-15: a observação é conferida depois de aparada e a versão, depois da observação; nada é gravado antes. */
    @Transactional
    public OrganizacaoResponse aprovar(Long id, AprovacaoRequest request, Long usuarioId) {
        Organizacao organizacao = comResponsavel(id);
        String observacao = UsuarioService.aparar(request.observacao());
        if (observacao.length() < 10 || observacao.length() > 500) {
            throw new CampoInvalidoException("observacao", "A observação deve ter de 10 a 500 caracteres.");
        }
        if (!request.versao().equals(organizacao.getVersao())) {
            throw new ConflitoException("Os dados da organização mudaram. Confira de novo.");
        }
        DecisaoOrganizacao registro = decidir(organizacao, StatusOrganizacao.APROVADA, null, usuarioId);
        registro.setObservacao(observacao);
        registro.setConferencias(request.conferencias().stream().map(ConferenciaAprovacao::valueOf)
                .collect(Collectors.toSet()));
        return gravar(organizacao, registro);
    }

    @Transactional
    public OrganizacaoResponse rejeitar(Long id, RejeicaoRequest request, Long usuarioId) {
        Organizacao organizacao = comResponsavel(id);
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
        return AnaliseOrganizacaoResponse.de(organizacao, ultima, repetidas);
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
        return registro;
    }

    private OrganizacaoResponse gravar(Organizacao organizacao, DecisaoOrganizacao registro) {
        organizacaoRepository.save(organizacao);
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

    private static void preencher(Organizacao organizacao, OrganizacaoRequest dados, String nome) {
        organizacao.setNome(nome);
        organizacao.setDescricao(dados.descricao());
        organizacao.setCidade(dados.cidade());
        organizacao.setUf(Uf.valueOf(dados.uf()));
        // link vazio é o mesmo que sem link
        organizacao.setLink(dados.link() == null || dados.link().isEmpty() ? null : dados.link());
    }
}
