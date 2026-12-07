package br.com.tsugira.service;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.config.DemoInicializador;
import br.com.tsugira.dto.ContagemResponse;
import br.com.tsugira.dto.IndicadoresResponse;
import br.com.tsugira.dto.MinhaOportunidadeResponse;
import br.com.tsugira.dto.OportunidadeDetalheResponse;
import br.com.tsugira.dto.OportunidadeRequest;
import br.com.tsugira.dto.OportunidadeResponse;
import br.com.tsugira.dto.RemocaoOportunidadeRequest;
import br.com.tsugira.exception.AcessoNegadoException;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.AcaoOportunidade;
import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.DecisaoOportunidade;
import br.com.tsugira.model.Modalidade;
import br.com.tsugira.model.Municipio;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.StatusInscricao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.CategoriaRepository;
import br.com.tsugira.repository.DecisaoOportunidadeRepository;
import br.com.tsugira.repository.DecisaoOrganizacaoRepository;
import br.com.tsugira.repository.InscricaoRepository;
import br.com.tsugira.repository.OportunidadeRepository;
import br.com.tsugira.repository.OrganizacaoRepository;
import br.com.tsugira.repository.TermoDaBusca;
import br.com.tsugira.repository.UsuarioRepository;

@Service
public class OportunidadeService {

    private static final String NAO_ENCONTRADA = "Oportunidade não encontrada.";
    private static final String ORGANIZACAO_NAO_ENCONTRADA = "Organização não encontrada.";
    private static final String ACESSO_NEGADO = "Você não tem permissão para realizar esta operação.";
    private static final String NAO_APROVADA = "Sua organização ainda não foi aprovada para publicar.";
    private static final String CATEGORIA_REMOVIDA = "A categoria escolhida foi removida. Escolha outra.";
    // a tela depende de o 409 de título começar com "Sua organização já tem" (aqui e em exigirTituloLivre)
    private static final String TITULO_REPETIDO_NA_CORRIDA = "Sua organização já tem uma oportunidade com este título. "
            + "Mude o título ou edite a que já existe.";
    private static final String VAGAS_ABAIXO_DAS_ACEITAS = "O número de vagas não pode ser menor que o de inscrições aceitas.";
    private static final String TRAVA_COM_ACEITAS = "Esta oportunidade já tem inscrições aceitas: local, cidade, UF, início e "
            + "modalidade não podem mudar. Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga.";
    private static final String SEM_LOCAL = "Informe o endereço onde a oportunidade acontece.";
    private static final DateTimeFormatter DATA_DA_TELA = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final char APOSTROFO_TIPOGRAFICO = '’';

    private final OportunidadeRepository oportunidadeRepository;
    private final OrganizacaoRepository organizacaoRepository;
    private final CategoriaRepository categoriaRepository;
    private final InscricaoRepository inscricaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final DecisaoOportunidadeRepository decisaoOportunidadeRepository;
    private final DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;
    private final MunicipioService municipioService;
    private final SinonimosDaBusca sinonimos;
    private final Clock clock;

    public OportunidadeService(OportunidadeRepository oportunidadeRepository, OrganizacaoRepository organizacaoRepository,
            CategoriaRepository categoriaRepository, InscricaoRepository inscricaoRepository,
            UsuarioRepository usuarioRepository, DecisaoOportunidadeRepository decisaoOportunidadeRepository,
            DecisaoOrganizacaoRepository decisaoOrganizacaoRepository, MunicipioService municipioService, SinonimosDaBusca sinonimos, Clock clock) {
        this.oportunidadeRepository = oportunidadeRepository;
        this.organizacaoRepository = organizacaoRepository;
        this.categoriaRepository = categoriaRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.decisaoOportunidadeRepository = decisaoOportunidadeRepository;
        this.decisaoOrganizacaoRepository = decisaoOrganizacaoRepository;
        this.municipioService = municipioService;
        this.sinonimos = sinonimos;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public Page<OportunidadeResponse> buscar(Long categoriaId, PublicoPrioritario publicoPrioritario, String texto,
            Pageable pageable) {
        List<TermoDaBusca> termos = List.of();
        if (texto != null) {
            // RS-16: o tamanho vale depois de aparar; o texto, os termos e o dicionário nunca vão para o log (RS-33)
            String aparado = UsuarioService.aparar(texto);
            if (aparado.length() < 2) {
                throw new CampoInvalidoException("texto", "Digite pelo menos 2 letras ou apague o campo.");
            }
            if (aparado.length() > 80) {
                throw new CampoInvalidoException("texto", "Use no máximo 80 letras.");
            }
            termos = sinonimos.termos(comApostrofoComum(aparado), categoriaRepository.findAllByOrderByNomeAsc());
        }
        LocalDate hoje = LocalDate.now(clock);
        // RS-26: a ordem (prazo, id) está no repository; o sort do cliente não passa
        Pageable pagina = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize());
        return oportunidadeRepository.buscarDisponiveisAbertas(categoriaId, publicoPrioritario, termos, hoje, pagina)
                .map(o -> OportunidadeResponse.de(o, hoje, demonstracao(o)));
    }

    /** RS-56: a marca vem do e-mail do responsável, já carregado com a organização; organização sem responsável não leva. */
    private static boolean demonstracao(Oportunidade oportunidade) {
        Usuario responsavel = oportunidade.getOrganizacao().getUsuario();
        return responsavel != null && DemoInicializador.EMAILS_DA_DEMONSTRACAO.contains(responsavel.getEmail());
    }

    @Transactional(readOnly = true)
    public OportunidadeDetalheResponse detalhar(Long id) {
        // RS-14: removida ou de organização não aprovada não existe para o público
        Oportunidade oportunidade = oportunidadeRepository
                .findByIdAndRemovidaFalseAndOrganizacaoStatus(id, StatusOrganizacao.APROVADA)
                .orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADA));
        return OportunidadeDetalheResponse.de(oportunidade, LocalDate.now(clock), seloDoCnpj(oportunidade.getOrganizacao()),
                demonstracao(oportunidade));
    }

    /** RS-52: o selo é calculado a cada leitura, pela última decisão da organização; sem CNPJ, nem consulta. */
    private LocalDate seloDoCnpj(Organizacao organizacao) {
        if (organizacao.getCnpj() == null) {
            return null;
        }
        return decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(List.of(organizacao.getId())).stream()
                .filter(ultima -> ultima.confereCnpj(organizacao.getCnpj()))
                .map(ultima -> ultima.getDecididoEm().toLocalDate()).findFirst().orElse(null);
    }

    /** UC-12, RF-26: contagens por categoria (na ordem do nome) e por cada público prioritário, com zero onde não há. */
    @Transactional(readOnly = true)
    public IndicadoresResponse calcularIndicadores(boolean demonstracao) {
        LocalDate hoje = LocalDate.now(clock);
        Map<Object, Long> porCategoria = totais(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorCategoria(hoje));
        Map<Object, Long> porPublico = totais(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(hoje));
        return new IndicadoresResponse(
                categoriaRepository.findAllByOrderByNomeAsc().stream()
                        .map(c -> new ContagemResponse(c.getNome(), porCategoria.getOrDefault(c.getId(), 0L)))
                        .toList(),
                java.util.Arrays.stream(PublicoPrioritario.values())
                        .map(p -> new ContagemResponse(p.name(), porPublico.getOrDefault(p, 0L)))
                        .toList(),
                demonstracao);
    }

    private static Map<Object, Long> totais(List<Object[]> linhas) {
        return linhas.stream().collect(Collectors.toMap(linha -> linha[0], linha -> (Long) linha[1]));
    }

    @Transactional
    public OportunidadeResponse criar(OportunidadeRequest request, Long usuarioId) {
        // RS-12: a dona é a organização da sessão; RS-13: o status vem do banco
        Organizacao organizacao = organizacaoRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new NaoEncontradoException(ORGANIZACAO_NAO_ENCONTRADA));
        exigirAprovada(organizacao);
        LocalDateTime agora = LocalDateTime.now(clock);
        Textos textos = conferir(request, agora, null);
        Categoria categoria = categoria(request.categoriaId());
        String chave = TextoNormalizado.chaveDeComparacao(textos.titulo());
        exigirTituloLivre(organizacao.getId(), chave, null);

        Oportunidade oportunidade = new Oportunidade();
        definirCidade(oportunidade, request);
        oportunidade.setOrganizacao(organizacao);
        oportunidade.setRemovida(false);
        oportunidade.setCriadaEm(agora);
        preencher(oportunidade, request, textos, categoria, chave);
        return OportunidadeResponse.de(gravar(oportunidade), agora.toLocalDate(), demonstracao(oportunidade));
    }

    @Transactional(readOnly = true)
    public Page<MinhaOportunidadeResponse> listarMinhas(Long usuarioId, Pageable pageable) {
        Organizacao organizacao = organizacaoRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new NaoEncontradoException(ORGANIZACAO_NAO_ENCONTRADA));
        LocalDate hoje = LocalDate.now(clock);
        // RS-26: o sort do cliente é descartado
        Pageable pagina = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(),
                Sort.by(Sort.Order.desc("criadaEm"), Sort.Order.desc("id")));
        Page<Oportunidade> oportunidades = oportunidadeRepository.listarDaOrganizacao(organizacao.getId(), pagina);

        // uma consulta ao histórico para a página inteira, e só se há removida nela
        List<Long> removidas = oportunidades.stream().filter(Oportunidade::isRemovida).map(Oportunidade::getId).toList();
        // com duas remoções da mesma oportunidade (corrida), vale a de menor id
        Map<Long, DecisaoOportunidade> remocoes = removidas.isEmpty() ? Map.of()
                : decisaoOportunidadeRepository.findByOportunidadeIdInAndAutorPerfil(removidas, Perfil.ADMIN).stream()
                        .collect(Collectors.toMap(d -> d.getOportunidade().getId(), Function.identity(),
                                (a, b) -> a.getId() < b.getId() ? a : b));
        return oportunidades.map(o -> MinhaOportunidadeResponse.de(o, hoje, remocoes.get(o.getId())));
    }

    @Transactional
    public OportunidadeResponse atualizar(Long id, OportunidadeRequest request, Long usuarioId) {
        Oportunidade oportunidade = oportunidadeRepository.findByIdAndRemovidaFalse(id)
                .orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADA));
        if (!oportunidade.pertenceA(usuarioId)) { // RS-11
            throw new AcessoNegadoException(ACESSO_NEGADO);
        }
        exigirAprovada(oportunidade.getOrganizacao());
        LocalDateTime agora = LocalDateTime.now(clock);
        Textos textos = conferir(request, agora, oportunidade);
        Categoria categoria = categoria(request.categoriaId());
        String chave = TextoNormalizado.chaveDeComparacao(textos.titulo());
        exigirTituloLivre(oportunidade.getOrganizacao().getId(), chave, id);
        long aceitas = inscricaoRepository.countByOportunidadeIdAndStatus(id, StatusInscricao.ACEITA);
        if (request.vagas() < aceitas) {
            throw new ConflitoException(VAGAS_ABAIXO_DAS_ACEITAS);
        }
        // RF-13 / CA-8: quem foi aceito já combinou local, cidade, UF, início e modalidade; texto vai comparado já normalizado
        if (aceitas > 0) {
            if (!Objects.equals(textos.local(), oportunidade.getLocal())
                    || !request.inicio().equals(oportunidade.getInicio())
                    || Modalidade.valueOf(request.modalidade()) != oportunidade.getModalidade()
                    || cidadeMudou(oportunidade, request)) {
                throw new ConflitoException(TRAVA_COM_ACEITAS);
            }
        } else {
            definirCidade(oportunidade, request);
        }

        // definirCidade já gravou a cidade; se uma recusa vier depois, a transação desfaz tudo (RS-48), e o texto só muda a partir daqui
        preencher(oportunidade, request, textos, categoria, chave);
        oportunidade.setEditadaEm(agora);
        return OportunidadeResponse.de(gravar(oportunidade), agora.toLocalDate(), demonstracao(oportunidade));
    }

    /** RS-50: a dona remove sem motivo, em qualquer status; o ADMIN remove com motivo. As duas remoções deixam registro. */
    @Transactional
    public void remover(Long id, RemocaoOportunidadeRequest request, Long usuarioId) {
        Oportunidade oportunidade = oportunidadeRepository.findByIdAndRemovidaFalse(id)
                .orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADA));
        // o perfil vem do banco, nunca do corpo (RS-12)
        Usuario autor = usuarioRepository.findById(usuarioId).orElseThrow(() -> new AcessoNegadoException(ACESSO_NEGADO));
        boolean admin = autor.getPerfil() == Perfil.ADMIN;
        if (!admin && !oportunidade.pertenceA(usuarioId)) { // RS-11
            throw new AcessoNegadoException(ACESSO_NEGADO);
        }
        String motivo = admin ? TextoNormalizado.motivoDoAdmin(request == null ? null : request.motivo()) : null;

        oportunidade.setRemovida(true);
        // antes do registro: quem perde a corrida de versão não grava registro (RS-50)
        gravar(oportunidade);
        DecisaoOportunidade registro = new DecisaoOportunidade();
        registro.setOportunidade(oportunidade);
        registro.setAcao(AcaoOportunidade.REMOVIDA);
        registro.setAutorId(usuarioId);
        registro.setAutorPerfil(autor.getPerfil());
        registro.setDecididoEm(LocalDateTime.now(clock));
        registro.setTitulo(oportunidade.getTitulo());
        registro.setMotivo(motivo);
        // a falha daqui não é tratada: a transação desfaz a remoção (RS-50)
        decisaoOportunidadeRepository.save(registro);
    }

    /**
     * UC-08, RS-50: chamado só por UsuarioService.excluirConta, na transação dela. Cada oportunidade é gravada com
     * saveAndFlush, para a falha de versão aparecer aqui, e deixa o registro REMOVIDA; a falha desfaz a exclusão inteira.
     */
    @Transactional
    public void removerDaOrganizacao(Long organizacaoId, Long usuarioId) {
        LocalDateTime agora = LocalDateTime.now(clock);
        for (Oportunidade oportunidade : oportunidadeRepository.findByOrganizacaoIdAndRemovidaFalse(organizacaoId)) {
            oportunidade.setRemovida(true);
            gravar(oportunidade);
            DecisaoOportunidade registro = new DecisaoOportunidade();
            registro.setOportunidade(oportunidade);
            registro.setAcao(AcaoOportunidade.REMOVIDA);
            registro.setAutorId(usuarioId);
            registro.setAutorPerfil(Perfil.ORGANIZACAO);
            registro.setDecididoEm(agora);
            registro.setTitulo(oportunidade.getTitulo());
            decisaoOportunidadeRepository.save(registro);
        }
    }

    private record Textos(String titulo, String descricao, String local) {
    }

    private static void exigirAprovada(Organizacao organizacao) {
        if (organizacao.getStatus() != StatusOrganizacao.APROVADA) {
            throw new AcessoNegadoException(NAO_APROVADA);
        }
    }

    /** RS-16: normaliza e confere os textos, depois o prazo e o início; o relógio é lido uma vez, por quem chama; gravada é null ao publicar. */
    private static Textos conferir(OportunidadeRequest request, LocalDateTime agora, Oportunidade gravada) {
        String titulo = TextoNormalizado.normalizar(request.titulo());
        if (titulo.isEmpty()) {
            throw new CampoInvalidoException("titulo", "Informe o título.");
        }
        conferirTamanho("titulo", titulo, 5, 120, "O título deve ter de 5 a 120 caracteres.");
        if (titulo.codePoints().noneMatch(Character::isLetter)) {
            throw new CampoInvalidoException("titulo", "Escreva o título com pelo menos uma letra.");
        }

        String descricao = TextoNormalizado.semInvisiveis(request.descricao());
        if (TextoNormalizado.normalizar(descricao).isEmpty()) { // isBlank deixa passar o U+00A0
            throw new CampoInvalidoException("descricao", "Informe a descrição.");
        }
        conferirTamanho("descricao", descricao, 20, 2000, "A descrição deve ter de 20 a 2000 caracteres.");

        // com ONLINE o local enviado é descartado, antes de conferir (RF-11 / CA-7)
        String local = null;
        if (Modalidade.valueOf(request.modalidade()) != Modalidade.ONLINE) {
            local = request.local() == null ? "" : TextoNormalizado.normalizar(request.local());
            if (local.isEmpty()) {
                throw new CampoInvalidoException("local", SEM_LOCAL);
            }
            conferirTamanho("local", local, 5, 200, "O endereço deve ter de 5 a 200 caracteres.");
        }

        LocalDate hoje = agora.toLocalDate();
        LocalDate teto = hoje.plusYears(1);
        if (request.prazo().isBefore(hoje)) {
            throw new CampoInvalidoException("prazo", "O prazo deve ser hoje ou uma data futura.");
        }
        if (request.prazo().isAfter(teto)) {
            throw new CampoInvalidoException("prazo",
                    "O prazo pode ser de até um ano a partir de hoje. Escolha uma data até " + DATA_DA_TELA.format(teto) + ".");
        }
        // na edição o início no passado é aceito (P-15), mas não antes do dia da publicação; o igual ao gravado não passa pelo piso (RS-16)
        if (gravada == null && request.inicio().isBefore(agora)) {
            throw new CampoInvalidoException("inicio", "Essa data já passou. Escolha uma data e um horário a partir de agora.");
        }
        if (gravada != null && !request.inicio().equals(gravada.getInicio())
                && request.inicio().toLocalDate().isBefore(gravada.getCriadaEm().toLocalDate())) {
            throw new CampoInvalidoException("inicio", "O início não pode ser antes da publicação da oportunidade, em "
                    + DATA_DA_TELA.format(gravada.getCriadaEm()) + ". Escolha uma data a partir desse dia.");
        }
        if (request.inicio().toLocalDate().isAfter(teto)) {
            throw new CampoInvalidoException("inicio",
                    "O início pode ser em até um ano a partir de hoje. Escolha uma data até " + DATA_DA_TELA.format(teto) + ".");
        }
        return new Textos(titulo, descricao, local);
    }

    /** RS-16: a cidade ausente vale vazia. */
    private static String cidadeNormalizada(OportunidadeRequest request) {
        return request.cidade() == null ? "" : TextoNormalizado.normalizar(request.cidade());
    }

    /**
     * RS-48, IB-1: a trava da inscrição aceita decide só por comparação, sem 400: buscar nunca lança, e o registro com
     * código é comparado pelo código; o antigo (sem código), pela chave da cidade gravada, sem ler a lista.
     */
    private boolean cidadeMudou(Oportunidade oportunidade, OportunidadeRequest request) {
        Uf uf = Uf.valueOf(request.uf());
        String cidade = cidadeNormalizada(request);
        if (uf != oportunidade.getUf()) {
            return true;
        }
        if (oportunidade.getCodigoIbge() != null) {
            return cidade.isEmpty() || municipioService.buscar(uf, cidade).map(Municipio::getCodigo)
                    .filter(oportunidade.getCodigoIbge()::equals).isEmpty();
        }
        if (oportunidade.getCidade() != null) {
            return !TextoNormalizado.chaveDeComparacao(cidade).equals(TextoNormalizado.chaveDeComparacao(oportunidade.getCidade()));
        }
        return !cidade.isEmpty();
    }

    /**
     * RS-16, RS-57, IB-2: o ponto único da conferência da cidade (publicar e editar sem inscrição aceita), a última
     * conferência antes da gravação; só grava na entidade depois de conferir. Dado antigo sem mudança passa por buscar
     * e nunca responde 400; o resto, por resolver.
     */
    private void definirCidade(Oportunidade oportunidade, OportunidadeRequest request) {
        Uf uf = Uf.valueOf(request.uf());
        String cidade = cidadeNormalizada(request);
        Municipio municipio = null;
        if (cidade.isEmpty()) {
            if (Modalidade.valueOf(request.modalidade()) != Modalidade.ONLINE) {
                throw new CampoInvalidoException("cidade", "Informe a cidade.");
            }
        } else if (oportunidade.getCodigoIbge() == null && oportunidade.getCidade() != null && uf == oportunidade.getUf()
                && TextoNormalizado.chaveDeComparacao(cidade).equals(TextoNormalizado.chaveDeComparacao(oportunidade.getCidade()))) {
            Optional<Municipio> achado = municipioService.buscar(uf, cidade);
            if (achado.isEmpty()) {
                return;
            }
            municipio = achado.get();
        } else {
            municipio = municipioService.resolver(uf, cidade);
        }
        oportunidade.setUf(uf);
        oportunidade.setCidade(municipio == null ? null : municipio.getNome());
        oportunidade.setCodigoIbge(municipio == null ? null : municipio.getCodigo());
    }

    private static void conferirTamanho(String campo, String texto, int minimo, int maximo, String mensagem) {
        int tamanho = texto.codePointCount(0, texto.length());
        if (tamanho < minimo || tamanho > maximo) {
            throw new CampoInvalidoException(campo, mensagem);
        }
    }

    private Categoria categoria(Long categoriaId) {
        return categoriaRepository.findById(categoriaId)
                .orElseThrow(() -> new CampoInvalidoException("categoriaId", CATEGORIA_REMOVIDA));
    }

    // RS-16: a própria oportunidade, na edição, não conta como repetida.
    // A mensagem mantém o começo "Sua organização já tem": a tela depende dele (ver TITULO_REPETIDO_NA_CORRIDA).
    private void exigirTituloLivre(Long organizacaoId, String chave, Long idDaPropria) {
        oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(organizacaoId, chave)
                .filter(outra -> !Objects.equals(outra.getId(), idDaPropria))
                .ifPresent(outra -> {
                    throw new ConflitoException("Sua organização já tem a oportunidade \"" + outra.getTitulo()
                            + "\". Mude o título ou edite a que já existe.");
                });
    }

    private static void preencher(Oportunidade oportunidade, OportunidadeRequest request, Textos textos,
            Categoria categoria, String chave) {
        oportunidade.setCategoria(categoria);
        oportunidade.setTitulo(textos.titulo());
        oportunidade.setChaveTitulo(chave);
        oportunidade.setDescricao(textos.descricao());
        oportunidade.setPublicoPrioritario(PublicoPrioritario.valueOf(request.publicoPrioritario()));
        oportunidade.setModalidade(Modalidade.valueOf(request.modalidade()));
        oportunidade.setLocal(textos.local());
        oportunidade.setInicio(request.inicio());
        oportunidade.setPrazo(request.prazo());
        oportunidade.setVagas(request.vagas());
        // link vazio é o mesmo que sem link
        oportunidade.setLink(request.link() == null || request.link().isEmpty() ? null : request.link());
    }

    /**
     * RS-23: as duas corridas com o banco viram resposta de regra; o nome da restrição as distingue (ADR-038).
     * RS-50: versão mudada entre a leitura e a gravação vira 409.
     */
    private Oportunidade gravar(Oportunidade oportunidade) {
        try {
            return oportunidadeRepository.saveAndFlush(oportunidade);
        } catch (OptimisticLockingFailureException e) {
            throw new ConflitoException("Os dados da oportunidade mudaram. Confira de novo.");
        } catch (DataIntegrityViolationException e) {
            String restricao = e.getCause() instanceof ConstraintViolationException c ? c.getConstraintName() : null;
            if (restricao != null && restricao.contains("uk_oportunidade_organizacao_chave_ativa")) {
                throw new ConflitoException(TITULO_REPETIDO_NA_CORRIDA);
            }
            if (restricao != null && restricao.contains("fk_oportunidade_categoria")) {
                throw new CampoInvalidoException("categoriaId", CATEGORIA_REMOVIDA);
            }
            throw e;
        }
    }

    private static String comApostrofoComum(String texto) {
        return texto == null ? null : texto.replace(APOSTROFO_TIPOGRAFICO, '\'');
    }
}
