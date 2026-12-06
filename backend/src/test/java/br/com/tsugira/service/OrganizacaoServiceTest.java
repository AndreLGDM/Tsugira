package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.dto.AnaliseOrganizacaoResponse;
import br.com.tsugira.dto.AprovacaoRequest;
import br.com.tsugira.dto.CadastroOrganizacaoRequest;
import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.DecisaoResponse;
import br.com.tsugira.dto.NomeRepetidoResponse;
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

/** Regras de negócio do OrganizacaoService, sem banco (UC-02, UC-13, UC-14, UC-25, UC-26, UC-27, UC-43, UC-44). */
@ExtendWith(MockitoExtension.class)
class OrganizacaoServiceTest {

    // RF-08 / CA-16: relógio fixo em 2026-12-01 10:30 (fuso de Brasília)
    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 30);
    private static final Long ID_DO_RESPONSAVEL = 7L;
    private static final Long ID_DO_ADMIN = 1L;
    private static final Long ID_DA_ORGANIZACAO = 30L;
    private static final String DESCRICAO = "Oficinas gratuitas de leitura e escrita.";
    private static final String DESCRICAO_ANTIGA = "Descrição antiga da organização, com texto suficiente.";
    private static final String LINK_ANTIGO = "https://antigo.exemplo.org";
    private static final String MOTIVO = "Atuação fora do escopo da plataforma.";
    private static final String OBSERVACAO = "Site e telefone conferidos com a coordenadora.";
    private static final String MENSAGEM_IDADE = "É preciso ter 18 anos ou mais para se cadastrar.";
    private static final String MENSAGEM_NOME_BLOQUEADO = "O nome não pode ser alterado depois da aprovação.";
    private static final String MENSAGEM_TAMANHO_OBSERVACAO = "A observação deve ter de 10 a 500 caracteres.";
    private static final String MENSAGEM_VERSAO = "Os dados da organização mudaram. Confira de novo.";
    private static final String MENSAGEM_JA_ANALISADA = "Esta organização já foi analisada.";

    @Mock
    private OrganizacaoRepository organizacaoRepository;

    @Mock
    private DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private UsuarioService usuarioService;

    // cidade pela lista do IBGE: o dublê responde como o MunicipioService do contrato, sobre uma lista curta e real
    @Mock
    private MunicipioService municipioService;

    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(AGORA);

    @InjectMocks
    private OrganizacaoService service;

    @BeforeEach
    void dubleDaListaDeMunicipios() {
        MunicipiosDeTeste.imitarALista(municipioService);
    }

    private static CadastroUsuarioRequest responsavel(LocalDate nascimento) {
        return new CadastroUsuarioRequest("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", nascimento, true, null);
    }

    private static OrganizacaoRequest dadosDaOrganizacao(String nome) {
        return new OrganizacaoRequest(nome, DESCRICAO, "Recife", "PE", "https://exemplo.org", null);
    }

    private static Usuario usuario(Long id, String nome, String email, Perfil perfil) {
        Usuario usuario = new Usuario();
        // a entidade não tem setId: o id vem do banco
        ReflectionTestUtils.setField(usuario, "id", id);
        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setPerfil(perfil);
        usuario.setAtivo(true);
        return usuario;
    }

    private static Usuario usuarioResponsavel() {
        return usuario(ID_DO_RESPONSAVEL, "Maria Souza", "maria@exemplo.com", Perfil.ORGANIZACAO);
    }

    private static Organizacao organizacao(Long id, StatusOrganizacao status, String motivoRejeicao) {
        Organizacao organizacao = new Organizacao();
        ReflectionTestUtils.setField(organizacao, "id", id);
        organizacao.setUsuario(usuarioResponsavel());
        organizacao.setNome("Coletivo Travessia");
        organizacao.setDescricao(DESCRICAO_ANTIGA);
        organizacao.setCidade("Olinda");
        organizacao.setUf(Uf.PE);
        // cidade pela lista do IBGE: o registro atual tem o código de Olinda (o dado antigo, sem código, é montado no teste)
        ReflectionTestUtils.setField(organizacao, "codigoIbge", 2609600);
        organizacao.setLink(LINK_ANTIGO);
        organizacao.setStatus(status);
        organizacao.setMotivoRejeicao(motivoRejeicao);
        organizacao.setCriadoEm(AGORA.minusDays(10));
        // a versão nasce 0 (classes.md, Organizacao.versao)
        organizacao.setVersao(0L);
        return organizacao;
    }

    private static Organizacao organizacao(StatusOrganizacao status, String motivoRejeicao) {
        return organizacao(ID_DA_ORGANIZACAO, status, motivoRejeicao);
    }

    private static AprovacaoRequest aprovacao(String observacao, Long versao, String... conferencias) {
        return new AprovacaoRequest(new HashSet<>(List.of(conferencias)), observacao, versao);
    }

    private static AprovacaoRequest aprovacaoValida() {
        return aprovacao(OBSERVACAO, 0L, "SITE_OU_REDE_SOCIAL", "CONTATO");
    }

    private static DecisaoOrganizacao decisao(Organizacao organizacao, StatusOrganizacao tipo, Long autorId,
            LocalDateTime decididoEm) {
        DecisaoOrganizacao decisao = new DecisaoOrganizacao();
        decisao.setOrganizacao(organizacao);
        decisao.setDecisao(tipo);
        decisao.setAutorId(autorId);
        decisao.setDecididoEm(decididoEm);
        decisao.setConferencias(new HashSet<>());
        return decisao;
    }

    private static Collection<Long> idsIguaisA(Long... ids) {
        return argThat(recebidos -> recebidos != null && recebidos.size() == ids.length
                && recebidos.containsAll(List.of(ids)));
    }

    private void saveDevolveOArgumento() {
        when(organizacaoRepository.save(any(Organizacao.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
    }

    private Organizacao organizacaoGravada() {
        ArgumentCaptor<Organizacao> captor = ArgumentCaptor.forClass(Organizacao.class);
        verify(organizacaoRepository).save(captor.capture());
        return captor.getValue();
    }

    /** Fatia 6 (UC-26, UC-27): a decisão grava a organização com saveAndFlush, para a falha de versão aparecer ali. */
    private void saveAndFlushDevolveOArgumento() {
        when(organizacaoRepository.saveAndFlush(any(Organizacao.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
    }

    private Organizacao organizacaoGravadaNaDecisao() {
        ArgumentCaptor<Organizacao> captor = ArgumentCaptor.forClass(Organizacao.class);
        verify(organizacaoRepository).saveAndFlush(captor.capture());
        return captor.getValue();
    }

    private void nadaGravadoNaOrganizacao() {
        verify(organizacaoRepository, never()).save(any());
        verify(organizacaoRepository, never()).saveAndFlush(any());
    }

    private DecisaoOrganizacao decisaoGravada() {
        ArgumentCaptor<DecisaoOrganizacao> captor = ArgumentCaptor.forClass(DecisaoOrganizacao.class);
        verify(decisaoOrganizacaoRepository).save(captor.capture());
        return captor.getValue();
    }

    // ---------- cadastrar (UC-02) ----------

    @Test
    @DisplayName("RF-03 / CA-1, RS-12: cadastro cria o responsável com perfil ORGANIZACAO e a organização PENDENTE, ligada a ele")
    void cadastrar_deveCriarResponsavelEOrganizacaoPendente_quandoDadosValidos() {
        Usuario responsavel = usuarioResponsavel();
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(responsavel);
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), null));

        verify(usuarioService).criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO);
        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getUsuario()).isSameAs(responsavel);
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(gravada.getNome()).isEqualTo("Coletivo Travessia");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife");
        assertThat(gravada.getUf()).isEqualTo(Uf.PE);
        assertThat(gravada.getLink()).isEqualTo("https://exemplo.org");
        assertThat(gravada.getMotivoRejeicao()).isNull();
        assertThat(gravada.getCriadoEm()).isEqualTo(AGORA);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(resposta.nome()).isEqualTo("Coletivo Travessia");
    }

    @Test
    @DisplayName("RS-12: o perfil vindo no pedido nunca é lido; o responsável é sempre criado com ORGANIZACAO")
    void cadastrar_deveCriarComPerfilOrganizacao_mesmoComPerfilNoPedido() {
        CadastroUsuarioRequest dadosDoResponsavel = new CadastroUsuarioRequest("Maria Souza", "maria@exemplo.com",
                "Tsugira#2026a", LocalDate.of(1990, 5, 10), true, "ADMIN");
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(usuarioResponsavel());
        saveDevolveOArgumento();

        service.cadastrar(new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), "ADMIN"));

        verify(usuarioService).criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO);
        verify(usuarioService, never()).criarUsuario(any(), eq(Perfil.ADMIN));
    }

    @Test
    @DisplayName("RF-02 / CA-5, RS-34: responsável menor de 18 anos sai como erro em responsavel.dataNascimento e nenhuma organização é gravada")
    void cadastrar_deveRepassarErroComPrefixoResponsavel_quandoResponsavelMenorDe18() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(2008, 12, 2));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO))
                .thenThrow(new CampoInvalidoException("dataNascimento", MENSAGEM_IDADE));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, () -> service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), null)));

        assertThat(erro.getCampo()).isEqualTo("responsavel.dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE);
        verify(organizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-03 / CA-4: e-mail do responsável já cadastrado repassa o conflito e nenhuma organização é gravada")
    void cadastrar_deveRepassarConflito_quandoEmailJaCadastrado() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO))
                .thenThrow(new ConflitoException("Este e-mail já está cadastrado."));

        assertThrows(ConflitoException.class, () -> service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), null)));

        verify(organizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-03 / CA-1, RS-16: o cadastro grava nome, descrição e cidade sem os espaços das pontas")
    void cadastrar_deveGravarTextosAparados_quandoComEspacosNasPontas() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(usuarioResponsavel());
        saveDevolveOArgumento();
        OrganizacaoRequest comEspacos = new OrganizacaoRequest("  Coletivo Travessia  ", "  " + DESCRICAO + "  ",
                "  Recife  ", "PE", "https://exemplo.org", null);

        OrganizacaoResponse resposta = service.cadastrar(new CadastroOrganizacaoRequest(dadosDoResponsavel, comEspacos, null));

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getNome()).isEqualTo("Coletivo Travessia");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife");
        assertThat(resposta.nome()).isEqualTo("Coletivo Travessia");
    }

    @Test
    @DisplayName("RS-48: a organização nasce sem editadoEm")
    void cadastrar_deveGravarSemEditadoEm() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(usuarioResponsavel());
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), null));

        assertThat(organizacaoGravada().getEditadoEm()).isNull();
        assertThat(resposta.editadoEm()).isNull();
        assertThat(resposta.ultimaDecisao()).isNull();
    }

    // ---------- buscarMinha (UC-13) ----------

    @Test
    @DisplayName("RF-07 / CA-1, RS-11: devolve a organização do usuário da sessão, com o status REJEITADA e o motivo")
    void buscarMinha_deveDevolverStatusEMotivo_quandoOrganizacaoRejeitada() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.REJEITADA, "Descrição insuficiente para a análise.")));

        OrganizacaoResponse resposta = service.buscarMinha(ID_DO_RESPONSAVEL);

        assertThat(resposta.nome()).isEqualTo("Coletivo Travessia");
        assertThat(resposta.descricao()).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(resposta.cidade()).isEqualTo("Olinda");
        assertThat(resposta.uf()).isEqualTo(Uf.PE);
        assertThat(resposta.link()).isEqualTo(LINK_ANTIGO);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(resposta.motivoRejeicao()).isEqualTo("Descrição insuficiente para a análise.");
        // UC-13: só a lista do ADMIN e a consulta de análise preenchem a última decisão
        assertThat(resposta.ultimaDecisao()).isNull();
    }

    // ---------- atualizarMinha (UC-14) ----------

    @Test
    @DisplayName("RF-07 / CA-2, RS-35: organização APROVADA com o mesmo nome altera a descrição e continua APROVADA")
    void atualizarMinha_deveAtualizarEManterAprovada_quandoAprovadaComOMesmoNome() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao("Coletivo Travessia"), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife");
        assertThat(gravada.getLink()).isEqualTo("https://exemplo.org");
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.descricao()).isEqualTo(DESCRICAO);
    }

    @Test
    @DisplayName("RF-07 / CA-6, RS-35: organização APROVADA com outro nome recebe erro no campo nome e nada é gravado")
    void atualizarMinha_deveRecusarNoCampoNome_quandoAprovadaMudaONome() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizarMinha(dadosDaOrganizacao("Associação Nova Aurora"), ID_DO_RESPONSAVEL));

        assertThat(erro.getCampo()).isEqualTo("nome");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_NOME_BLOQUEADO);
        verify(organizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-07 / CA-3, RS-15: organização REJEITADA que salva volta para PENDENTE, com o motivo apagado")
    void atualizarMinha_deveVoltarParaPendenteSemMotivo_quandoRejeitada() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.REJEITADA, "Descrição insuficiente para a análise.")));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao("Coletivo Travessia Recife"), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(gravada.getMotivoRejeicao()).isNull();
        assertThat(gravada.getNome()).isEqualTo("Coletivo Travessia Recife");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(resposta.motivoRejeicao()).isNull();
    }

    @Test
    @DisplayName("RF-07 / CA-5, RS-15: organização PENDENTE altera os dados, inclusive o nome, e continua PENDENTE")
    void atualizarMinha_deveAtualizarInclusiveONomeEManterPendente_quandoPendente() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao("Associação Nova Aurora"), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getNome()).isEqualTo("Associação Nova Aurora");
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.PENDENTE);
    }

    @Test
    @DisplayName("RF-07 / CA-5, RS-16: a edição grava nome, descrição e cidade sem os espaços das pontas")
    void atualizarMinha_deveGravarTextosAparados_quandoComEspacosNasPontas() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        saveDevolveOArgumento();
        OrganizacaoRequest comEspacos = new OrganizacaoRequest("  Associação Nova Aurora  ", "  " + DESCRICAO + "  ",
                "  Recife  ", "PE", "https://exemplo.org", null);

        OrganizacaoResponse resposta = service.atualizarMinha(comEspacos, ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getNome()).isEqualTo("Associação Nova Aurora");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife");
        assertThat(resposta.nome()).isEqualTo("Associação Nova Aurora");
    }

    @Test
    @DisplayName("RF-07 / CA-2, RS-35: organização APROVADA que envia o mesmo nome com espaços nas pontas é aceita e continua APROVADA com o nome gravado")
    void atualizarMinha_deveAceitarEManterAprovada_quandoMesmoNomeComEspacosNasPontas() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao(" Coletivo Travessia "), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getNome()).isEqualTo("Coletivo Travessia");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(StatusOrganizacao.class)
    @DisplayName("RS-48: editar o perfil grava editadoEm com o relógio do servidor")
    void atualizarMinha_deveGravarEditadoEm_emQualquerStatus(StatusOrganizacao status) {
        Organizacao gravadaAntes = organizacao(status, null);
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL)).thenReturn(Optional.of(gravadaAntes));
        saveDevolveOArgumento();
        // CN-1: mesmo com os valores iguais aos gravados, a edição aceita grava editadoEm
        OrganizacaoRequest iguais = new OrganizacaoRequest("Coletivo Travessia", DESCRICAO_ANTIGA, "Olinda", "PE", LINK_ANTIGO, null);

        OrganizacaoResponse resposta = service.atualizarMinha(iguais, ID_DO_RESPONSAVEL);

        assertThat(organizacaoGravada().getEditadoEm()).isEqualTo(AGORA);
        assertThat(resposta.editadoEm()).isEqualTo(AGORA);
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RS-48: edição recusada não grava editadoEm")
    void atualizarMinha_naoDeveGravarEditadoEm_quandoEdicaoRecusada() {
        LocalDateTime edicaoAnterior = AGORA.minusDays(3);
        Organizacao aprovada = organizacao(StatusOrganizacao.APROVADA, null);
        aprovada.setEditadoEm(edicaoAnterior);
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL)).thenReturn(Optional.of(aprovada));

        assertThrows(CampoInvalidoException.class,
                () -> service.atualizarMinha(dadosDaOrganizacao("Associação Nova Aurora"), ID_DO_RESPONSAVEL));

        assertThat(aprovada.getEditadoEm()).isEqualTo(edicaoAnterior);
        verify(organizacaoRepository, never()).save(any());
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(value = StatusOrganizacao.class, names = {"PENDENTE", "REJEITADA"})
    @DisplayName("RS-15: editar o perfil nunca resulta em APROVADA")
    void atualizarMinha_nuncaDeveResultarEmAprovada(StatusOrganizacao status) {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL)).thenReturn(Optional.of(organizacao(status, null)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao("Coletivo Travessia"), ID_DO_RESPONSAVEL);

        assertThat(organizacaoGravada().getStatus()).isNotEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.status()).isNotEqualTo(StatusOrganizacao.APROVADA);
    }

    // ---------- listar (UC-25) ----------

    @Test
    @DisplayName("RF-08 / CA-1: com o filtro de status, lista só as organizações com responsável e aquele status")
    void listar_deveFiltrarPorStatus_quandoStatusInformado() {
        Organizacao pendente = organizacao(StatusOrganizacao.PENDENTE, null);
        when(organizacaoRepository.findByStatusAndUsuarioIsNotNull(eq(StatusOrganizacao.PENDENTE), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(pendente), PageRequest.of(0, 20), 1));

        Page<OrganizacaoResponse> pagina = service.listar(StatusOrganizacao.PENDENTE, false, PageRequest.of(0, 20));

        assertThat(pagina.getContent()).extracting(OrganizacaoResponse::nome).containsExactly("Coletivo Travessia");
        assertThat(pagina.getTotalElements()).isEqualTo(1);
        verify(organizacaoRepository, never()).findByUsuarioIsNotNull(any());
    }

    @Test
    @DisplayName("RF-08 / CA-10: sem o filtro de status, lista todas as organizações com responsável")
    void listar_deveListarTodasComResponsavel_quandoSemStatus() {
        when(organizacaoRepository.findByUsuarioIsNotNull(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

        Page<OrganizacaoResponse> pagina = service.listar(null, false, PageRequest.of(0, 20));

        assertThat(pagina.getContent()).isEmpty();
        verify(organizacaoRepository, never()).findByStatusAndUsuarioIsNotNull(any(), any());
        // UC-25: com a página vazia, a segunda consulta não é feita
        verify(decisaoOrganizacaoRepository, never()).buscarUltimasPorOrganizacao(anyCollection());
    }

    @Test
    @DisplayName("RS-26: o sort do cliente não chega à consulta; o service pede só número e tamanho da página, em ordem de id crescente")
    void listar_deveDescartarOSortDoCliente() {
        when(organizacaoRepository.findByStatusAndUsuarioIsNotNull(eq(StatusOrganizacao.PENDENTE), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(2, 15), 0));
        when(organizacaoRepository.findByUsuarioIsNotNull(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(2, 15), 0));
        Pageable doCliente = PageRequest.of(2, 15, Sort.by(Sort.Direction.DESC, "nome"));

        service.listar(StatusOrganizacao.PENDENTE, false, doCliente);
        service.listar(null, false, doCliente);

        PageRequest esperado = PageRequest.of(2, 15, Sort.by(Sort.Direction.ASC, "id"));
        verify(organizacaoRepository).findByStatusAndUsuarioIsNotNull(StatusOrganizacao.PENDENTE, esperado);
        verify(organizacaoRepository).findByUsuarioIsNotNull(esperado);
    }

    @Test
    @DisplayName("RF-08 / CA-25: a lista do ADMIN traz a última decisão de cada organização com uma consulta por página")
    void listar_deveTrazerAUltimaDecisaoDeCadaOrganizacao_comUmaConsultaPorPagina() {
        Organizacao voltouDaRejeicao = organizacao(30L, StatusOrganizacao.PENDENTE, null);
        voltouDaRejeicao.setEditadoEm(LocalDateTime.of(2026, 11, 26, 9, 0));
        Organizacao nuncaDecidida = organizacao(31L, StatusOrganizacao.PENDENTE, null);
        DecisaoOrganizacao rejeicao = decisao(voltouDaRejeicao, StatusOrganizacao.REJEITADA, ID_DO_ADMIN,
                LocalDateTime.of(2026, 11, 25, 14, 15));
        rejeicao.setMotivo(MOTIVO);
        when(organizacaoRepository.findByUsuarioIsNotNull(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(voltouDaRejeicao, nuncaDecidida), PageRequest.of(0, 20), 2));
        when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(idsIguaisA(30L, 31L))).thenReturn(List.of(rejeicao));

        Page<OrganizacaoResponse> pagina = service.listar(null, false, PageRequest.of(0, 20));

        OrganizacaoResponse primeira = pagina.getContent().get(0);
        assertThat(primeira.editadoEm()).isEqualTo(LocalDateTime.of(2026, 11, 26, 9, 0));
        assertThat(primeira.ultimaDecisao().decisao()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(primeira.ultimaDecisao().decididoEm()).isEqualTo(LocalDateTime.of(2026, 11, 25, 14, 15));
        assertThat(primeira.ultimaDecisao().motivo()).isEqualTo(MOTIVO);
        assertThat(pagina.getContent().get(1).ultimaDecisao()).isNull();
        verify(decisaoOrganizacaoRepository, times(1)).buscarUltimasPorOrganizacao(anyCollection());
    }

    // ---------- aprovar (UC-26) ----------

    @Test
    @DisplayName("RF-08 / CA-2, CA-16, RS-15: aprovar registra data, autor, conferências e observação")
    void aprovar_deveAprovarERegistrarDecisaoComConferenciasEObservacao_quandoOrganizacaoPendente() {
        Organizacao pendente = organizacao(StatusOrganizacao.PENDENTE, null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(pendente));
        saveAndFlushDevolveOArgumento();

        OrganizacaoResponse resposta = service.aprovar(ID_DA_ORGANIZACAO, aprovacaoValida(), ID_DO_ADMIN);

        assertThat(organizacaoGravadaNaDecisao().getStatus()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
        DecisaoOrganizacao decisao = decisaoGravada();
        assertThat(decisao.getOrganizacao()).isSameAs(pendente);
        assertThat(decisao.getDecisao()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(decisao.getConferencias())
                .containsExactlyInAnyOrder(ConferenciaAprovacao.SITE_OU_REDE_SOCIAL, ConferenciaAprovacao.CONTATO);
        assertThat(decisao.getObservacao()).isEqualTo(OBSERVACAO);
        assertThat(decisao.getAutorId()).isEqualTo(ID_DO_ADMIN);
        assertThat(decisao.getDecididoEm()).isEqualTo(AGORA);
        assertThat(decisao.getMotivo()).isNull();
    }

    static Stream<Arguments> decisoesForaDoStatusCerto() {
        return Stream.of(
                Arguments.of("aprovar a APROVADA", StatusOrganizacao.APROVADA, true),
                Arguments.of("aprovar a REJEITADA", StatusOrganizacao.REJEITADA, true),
                Arguments.of("rejeitar a REJEITADA", StatusOrganizacao.REJEITADA, false));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("decisoesForaDoStatusCerto")
    @DisplayName("RS-15, RF-08 / CA-34: aprovar a APROVADA ou a REJEITADA e rejeitar a REJEITADA lançam conflito e nada gravam")
    void decisoes_devemLancarConflitoJaAnalisada_quandoForaDoStatusCerto(String caso, StatusOrganizacao status,
            boolean aprovar) {
        Organizacao jaDecidida = organizacao(status, status == StatusOrganizacao.REJEITADA ? MOTIVO : null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(jaDecidida));

        ConflitoException erro = assertThrows(ConflitoException.class, () -> {
            if (aprovar) {
                service.aprovar(ID_DA_ORGANIZACAO, aprovacaoValida(), ID_DO_ADMIN);
            } else {
                service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);
            }
        });

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_JA_ANALISADA);
        assertThat(jaDecidida.getStatus()).isEqualTo(status);
        nadaGravadoNaOrganizacao();
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-08 / CA-34: o status vem antes da versão: a REJEITADA com versão antiga recebe o conflito de já analisada")
    void aprovar_deveConferirOStatusAntesDaVersao() {
        Organizacao rejeitada = organizacao(StatusOrganizacao.REJEITADA, MOTIVO);
        rejeitada.setVersao(5L);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(rejeitada));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.aprovar(ID_DA_ORGANIZACAO, aprovacao(OBSERVACAO, 2L, "CONTATO"), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_JA_ANALISADA);
    }

    @ParameterizedTest(name = "aprovar: {0}")
    @ValueSource(booleans = {true, false})
    @DisplayName("RS-23, RF-08 / CA-34: a falha de versão na gravação vira ConflitoException de já analisada")
    void decisoes_devemTrocarAFalhaDeVersaoPorConflitoJaAnalisada(boolean aprovar) {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        when(organizacaoRepository.saveAndFlush(any(Organizacao.class)))
                .thenThrow(new ObjectOptimisticLockingFailureException(Organizacao.class, ID_DA_ORGANIZACAO));

        ConflitoException erro = assertThrows(ConflitoException.class, () -> {
            if (aprovar) {
                service.aprovar(ID_DA_ORGANIZACAO, aprovacaoValida(), ID_DO_ADMIN);
            } else {
                service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);
            }
        });

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_JA_ANALISADA);
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-08 / CA-7: aprovar organização que não existe, ou cujo responsável excluiu a conta, lança NaoEncontradoException e nada é gravado")
    void aprovar_deveLancarNaoEncontrado_quandoOrganizacaoNaoExiste() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class, () -> service.aprovar(ID_DA_ORGANIZACAO, aprovacaoValida(), ID_DO_ADMIN));

        nadaGravadoNaOrganizacao();
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    static Stream<String> observacoesForaDoTamanho() {
        return Stream.of(
                "  Conferido  ", // 9 depois de aparada
                " Conferido ", // 9 depois de aparado o espaço não separável
                "a".repeat(501),
                "  " + "a".repeat(501) + "  ");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("observacoesForaDoTamanho")
    @DisplayName("RF-08 / CA-14: observação com 9 ou com 501 caracteres depois de aparada é recusada no campo observacao e nada é gravado")
    void aprovar_deveRecusarNoCampoObservacao_quandoForaDe10A500DepoisDeAparada(String observacao) {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.aprovar(ID_DA_ORGANIZACAO, aprovacao(observacao, 0L, "CONTATO"), ID_DO_ADMIN));

        assertThat(erro.getCampo()).isEqualTo("observacao");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_TAMANHO_OBSERVACAO);
        nadaGravadoNaOrganizacao();
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    static Stream<Arguments> observacoesNosLimites() {
        return Stream.of(
                Arguments.of("  Tudo certo  ", "Tudo certo"),
                Arguments.of("  Tudo certo  ", "Tudo certo"),
                Arguments.of("  " + "b".repeat(500) + "  ", "b".repeat(500)));
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("observacoesNosLimites")
    @DisplayName("RF-08 / CA-14: observação com 10 e com 500 caracteres é aceita e gravada sem os espaços das pontas")
    void aprovar_deveGravarObservacaoAparada_quandoNosLimites(String enviada, String gravada) {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        saveAndFlushDevolveOArgumento();

        service.aprovar(ID_DA_ORGANIZACAO, aprovacao(enviada, 0L, "CONTATO"), ID_DO_ADMIN);

        assertThat(decisaoGravada().getObservacao()).isEqualTo(gravada);
    }

    @Test
    @DisplayName("RF-08 / CA-23, RS-15: aprovar com versão diferente da gravada é recusado e nada é gravado")
    void aprovar_deveLancarConflito_quandoVersaoDiferenteDaGravada() {
        Organizacao editadaDepoisDaConsulta = organizacao(StatusOrganizacao.PENDENTE, null);
        editadaDepoisDaConsulta.setVersao(3L);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(editadaDepoisDaConsulta));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.aprovar(ID_DA_ORGANIZACAO, aprovacao(OBSERVACAO, 2L, "CONTATO"), ID_DO_ADMIN));
        // UC-26: o 400 do tamanho da observação vem antes do 409
        assertThrows(CampoInvalidoException.class,
                () -> service.aprovar(ID_DA_ORGANIZACAO, aprovacao("Curta", 2L, "CONTATO"), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_VERSAO);
        assertThat(editadaDepoisDaConsulta.getStatus()).isEqualTo(StatusOrganizacao.PENDENTE);
        nadaGravadoNaOrganizacao();
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    // ---------- rejeitar (UC-27) ----------

    @Test
    @DisplayName("RF-08 / CA-4, RS-12, RS-15: rejeitar registra data, autor e motivo")
    void rejeitar_deveRejeitarERegistrarDecisaoComMotivo_quandoOrganizacaoPendente() {
        Organizacao pendente = organizacao(StatusOrganizacao.PENDENTE, null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(pendente));
        saveAndFlushDevolveOArgumento();

        OrganizacaoResponse resposta = service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);

        Organizacao gravada = organizacaoGravadaNaDecisao();
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(gravada.getMotivoRejeicao()).isEqualTo(MOTIVO);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(resposta.motivoRejeicao()).isEqualTo(MOTIVO);
        DecisaoOrganizacao decisao = decisaoGravada();
        assertThat(decisao.getOrganizacao()).isSameAs(pendente);
        assertThat(decisao.getDecisao()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(decisao.getMotivo()).isEqualTo(MOTIVO);
        assertThat(decisao.getAutorId()).isEqualTo(ID_DO_ADMIN);
        assertThat(decisao.getDecididoEm()).isEqualTo(AGORA);
        // na rejeição, observação nula e conferências vazias (classes.md, DecisaoOrganizacao)
        assertThat(decisao.getObservacao()).isNull();
        assertThat(decisao.getConferencias()).isNullOrEmpty();
    }

    @Test
    @DisplayName("RF-08, RS-15: o ADMIN rejeita uma organização já APROVADA")
    void rejeitar_deveRejeitar_quandoOrganizacaoAprovada() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));
        saveAndFlushDevolveOArgumento();

        service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);

        assertThat(organizacaoGravadaNaDecisao().getStatus()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(decisaoGravada().getDecisao()).isEqualTo(StatusOrganizacao.REJEITADA);
    }

    @Test
    @DisplayName("RF-08 / CA-7: rejeitar organização que não existe, ou cujo responsável excluiu a conta, lança NaoEncontradoException e nada é gravado")
    void rejeitar_deveLancarNaoEncontrado_quandoOrganizacaoNaoExiste() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class,
                () -> service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN));

        nadaGravadoNaOrganizacao();
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    // ---------- cópia e editadoEm nas decisões (RF-08 / CA-24) ----------

    @Test
    @DisplayName("RF-08 / CA-24, RS-15: aprovar e rejeitar guardam a cópia de nome, descrição, cidade, UF e link")
    void decisoes_devemGuardarACopiaDosDadosDaOrganizacaoLida() {
        Organizacao comLink = organizacao(30L, StatusOrganizacao.PENDENTE, null);
        Organizacao semLink = organizacao(31L, StatusOrganizacao.PENDENTE, null);
        semLink.setNome("Associação Nova Aurora");
        semLink.setCidade("Recife");
        semLink.setUf(Uf.PB);
        semLink.setLink(null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(30L)).thenReturn(Optional.of(comLink));
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(31L)).thenReturn(Optional.of(semLink));
        saveAndFlushDevolveOArgumento();

        service.aprovar(30L, aprovacaoValida(), ID_DO_ADMIN);
        service.rejeitar(31L, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);

        ArgumentCaptor<DecisaoOrganizacao> captor = ArgumentCaptor.forClass(DecisaoOrganizacao.class);
        verify(decisaoOrganizacaoRepository, times(2)).save(captor.capture());
        DecisaoOrganizacao aprovacao = captor.getAllValues().get(0);
        assertThat(aprovacao.getNome()).isEqualTo("Coletivo Travessia");
        assertThat(aprovacao.getDescricao()).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(aprovacao.getCidade()).isEqualTo("Olinda");
        assertThat(aprovacao.getUf()).isEqualTo(Uf.PE);
        assertThat(aprovacao.getLink()).isEqualTo(LINK_ANTIGO);
        DecisaoOrganizacao rejeicao = captor.getAllValues().get(1);
        assertThat(rejeicao.getNome()).isEqualTo("Associação Nova Aurora");
        assertThat(rejeicao.getDescricao()).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(rejeicao.getCidade()).isEqualTo("Recife");
        assertThat(rejeicao.getUf()).isEqualTo(Uf.PB);
        assertThat(rejeicao.getLink()).isNull();
    }

    @Test
    @DisplayName("RS-48: aprovar e rejeitar não alteram editadoEm")
    void decisoes_naoDevemAlterarEditadoEm() {
        LocalDateTime edicao = LocalDateTime.of(2026, 11, 28, 16, 0);
        Organizacao editada = organizacao(StatusOrganizacao.PENDENTE, null);
        editada.setEditadoEm(edicao);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(editada));
        when(organizacaoRepository.saveAndFlush(any(Organizacao.class))).thenAnswer(invocacao -> {
            assertThat(invocacao.<Organizacao>getArgument(0).getEditadoEm()).isEqualTo(edicao);
            return invocacao.getArgument(0);
        });

        service.aprovar(ID_DA_ORGANIZACAO, aprovacaoValida(), ID_DO_ADMIN);
        service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);

        verify(organizacaoRepository, times(2)).saveAndFlush(any());
        assertThat(editada.getEditadoEm()).isEqualTo(edicao);
    }

    // ---------- histórico (RS-15) ----------

    @Test
    @DisplayName("RF-08 / CA-8, RS-15: aprovar, rejeitar e aprovar de novo deixam três registros no histórico")
    void decisoes_devemAcrescentarUmRegistroCadaUma_semAlterarOsAnteriores() {
        Organizacao analisada = organizacao(StatusOrganizacao.PENDENTE, null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(analisada));
        saveAndFlushDevolveOArgumento();

        service.aprovar(ID_DA_ORGANIZACAO, aprovacao(OBSERVACAO, 0L, "CONTATO"), ID_DO_ADMIN);
        service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);
        // RF-07 / CA-4: a responsável corrige os dados e a organização volta a PENDENTE (a aprovação só parte dela, CA-34)
        analisada.setStatus(StatusOrganizacao.PENDENTE);
        service.aprovar(ID_DA_ORGANIZACAO, aprovacao("Descrição conferida de novo com a equipe.", 0L, "DESCRICAO_COMPATIVEL"),
                ID_DO_ADMIN);

        ArgumentCaptor<DecisaoOrganizacao> captor = ArgumentCaptor.forClass(DecisaoOrganizacao.class);
        verify(decisaoOrganizacaoRepository, times(3)).save(captor.capture());
        List<DecisaoOrganizacao> decisoes = captor.getAllValues();
        assertThat(decisoes).doesNotHaveDuplicates();
        assertThat(decisoes).extracting(DecisaoOrganizacao::getDecisao)
                .containsExactly(StatusOrganizacao.APROVADA, StatusOrganizacao.REJEITADA, StatusOrganizacao.APROVADA);
        assertThat(decisoes).extracting(DecisaoOrganizacao::getMotivo).containsExactly(null, MOTIVO, null);
        assertThat(decisoes).extracting(DecisaoOrganizacao::getObservacao)
                .containsExactly(OBSERVACAO, null, "Descrição conferida de novo com a equipe.");
        assertThat(decisoes.get(0).getConferencias()).containsExactly(ConferenciaAprovacao.CONTATO);
        assertThat(decisoes.get(2).getConferencias()).containsExactly(ConferenciaAprovacao.DESCRICAO_COMPATIVEL);
        assertThat(decisoes).extracting(DecisaoOrganizacao::getAutorId).containsOnly(ID_DO_ADMIN);
        assertThat(decisoes).extracting(DecisaoOrganizacao::getDecididoEm).containsOnly(AGORA);
    }

    @Test
    @DisplayName("RF-08 / CA-17, CA-24, RS-15, RS-22: o histórico devolve a decisão, a data, o nome do autor, as conferências, a observação, o motivo e a cópia dos dados de cada registro")
    void listarDecisoes_deveDevolverCadaRegistroComONomeDoAutorEACopia() {
        Organizacao organizacao = organizacao(StatusOrganizacao.APROVADA, null);
        Usuario carla = usuario(1L, "Carla Mendes", "carla.admin@exemplo.com", Perfil.ADMIN);
        Usuario bruno = usuario(2L, "Bruno Lima", "bruno.admin@exemplo.com", Perfil.ADMIN);
        DecisaoOrganizacao aprovacao = decisao(organizacao, StatusOrganizacao.APROVADA, 1L, LocalDateTime.of(2026, 12, 1, 10, 30));
        aprovacao.setConferencias(new HashSet<>(Set.of(ConferenciaAprovacao.SITE_OU_REDE_SOCIAL, ConferenciaAprovacao.CONTATO)));
        aprovacao.setObservacao(OBSERVACAO);
        aprovacao.setNome("Coletivo Travessia");
        aprovacao.setDescricao(DESCRICAO_ANTIGA);
        aprovacao.setCidade("Olinda");
        aprovacao.setUf(Uf.PE);
        aprovacao.setLink(LINK_ANTIGO);
        DecisaoOrganizacao rejeicao = decisao(organizacao, StatusOrganizacao.REJEITADA, 2L, LocalDateTime.of(2026, 11, 25, 14, 15));
        rejeicao.setMotivo(MOTIVO);
        rejeicao.setNome("Coletivo Travessia");
        rejeicao.setDescricao("Descrição da época da rejeição, com texto suficiente.");
        rejeicao.setCidade("Olinda");
        rejeicao.setUf(Uf.PE);
        // AU-4 e CN-2: aprovação gravada antes das conferências e da cópia
        DecisaoOrganizacao antiga = decisao(organizacao, StatusOrganizacao.APROVADA, 1L, LocalDateTime.of(2026, 11, 20, 9, 0));
        when(organizacaoRepository.existsById(ID_DA_ORGANIZACAO)).thenReturn(true);
        when(decisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(ID_DA_ORGANIZACAO))
                .thenReturn(List.of(aprovacao, rejeicao, antiga));
        when(usuarioRepository.findAllById(any())).thenReturn(List.of(carla, bruno));

        List<DecisaoResponse> historico = service.listarDecisoes(ID_DA_ORGANIZACAO);

        assertThat(historico).extracting(DecisaoResponse::decisao)
                .containsExactly(StatusOrganizacao.APROVADA, StatusOrganizacao.REJEITADA, StatusOrganizacao.APROVADA);
        assertThat(historico).extracting(DecisaoResponse::autorNome).containsExactly("Carla Mendes", "Bruno Lima", "Carla Mendes");
        DecisaoResponse primeira = historico.get(0);
        assertThat(primeira.decididoEm()).isEqualTo(LocalDateTime.of(2026, 12, 1, 10, 30));
        assertThat(primeira.conferencias())
                .containsExactlyInAnyOrder(ConferenciaAprovacao.SITE_OU_REDE_SOCIAL, ConferenciaAprovacao.CONTATO);
        assertThat(primeira.observacao()).isEqualTo(OBSERVACAO);
        assertThat(primeira.motivo()).isNull();
        assertThat(primeira.nome()).isEqualTo("Coletivo Travessia");
        assertThat(primeira.descricao()).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(primeira.cidade()).isEqualTo("Olinda");
        assertThat(primeira.uf()).isEqualTo(Uf.PE);
        assertThat(primeira.link()).isEqualTo(LINK_ANTIGO);
        DecisaoResponse segunda = historico.get(1);
        assertThat(segunda.motivo()).isEqualTo(MOTIVO);
        assertThat(segunda.observacao()).isNull();
        assertThat(segunda.conferencias()).isEmpty();
        assertThat(segunda.descricao()).isEqualTo("Descrição da época da rejeição, com texto suficiente.");
        assertThat(segunda.link()).isNull();
        DecisaoResponse terceira = historico.get(2);
        assertThat(terceira.conferencias()).isEmpty();
        assertThat(terceira.observacao()).isNull();
        assertThat(terceira.nome()).isNull();
        assertThat(terceira.descricao()).isNull();
        assertThat(terceira.cidade()).isNull();
        assertThat(terceira.uf()).isNull();
        assertThat(terceira.link()).isNull();
        // uma consulta para os nomes de todos os autores, sem repetição
        @SuppressWarnings("unchecked")
        ArgumentCaptor<Iterable<Long>> autores = ArgumentCaptor.forClass(Iterable.class);
        verify(usuarioRepository, times(1)).findAllById(autores.capture());
        assertThat(autores.getValue()).containsExactlyInAnyOrder(1L, 2L);
    }

    @Test
    @DisplayName("RF-08 / CA-17, RS-15: histórico de organização que não existe responde 404")
    void listarDecisoes_deveLancarNaoEncontrado_quandoOrganizacaoNaoExiste() {
        when(organizacaoRepository.existsById(ID_DA_ORGANIZACAO)).thenReturn(false);

        assertThrows(NaoEncontradoException.class, () -> service.listarDecisoes(ID_DA_ORGANIZACAO));

        verify(decisaoOrganizacaoRepository, never()).findByOrganizacaoIdOrderByDecididoEmDescIdDesc(any());
    }

    @Test
    @DisplayName("RF-08 / CA-33, RS-15: o histórico de organização sem responsável é devolvido")
    void listarDecisoes_deveDevolverOHistorico_quandoResponsavelExcluiuAConta() {
        Organizacao semResponsavel = organizacao(StatusOrganizacao.APROVADA, null);
        semResponsavel.setUsuario(null);
        DecisaoOrganizacao aprovacao = decisao(semResponsavel, StatusOrganizacao.APROVADA, 1L, LocalDateTime.of(2026, 12, 1, 10, 30));
        aprovacao.setObservacao(OBSERVACAO);
        when(organizacaoRepository.existsById(ID_DA_ORGANIZACAO)).thenReturn(true);
        when(decisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(ID_DA_ORGANIZACAO))
                .thenReturn(List.of(aprovacao));
        when(usuarioRepository.findAllById(any()))
                .thenReturn(List.of(usuario(1L, "Carla Mendes", "carla.admin@exemplo.com", Perfil.ADMIN)));

        List<DecisaoResponse> historico = service.listarDecisoes(ID_DA_ORGANIZACAO);

        assertThat(historico).singleElement().satisfies(decisao -> {
            assertThat(decisao.decisao()).isEqualTo(StatusOrganizacao.APROVADA);
            assertThat(decisao.observacao()).isEqualTo(OBSERVACAO);
            assertThat(decisao.autorNome()).isEqualTo("Carla Mendes");
        });
        // ADR-036: vale o id que existe na tabela; o método não exige nem lê o responsável
        verify(organizacaoRepository, never()).findByIdAndUsuarioIsNotNull(any());
    }

    // ---------- consulta de análise (UC-44) ----------

    @Test
    @DisplayName("RF-08 / CA-20, CA-21, CA-25, RS-48: a consulta de análise devolve os dados, a versão, o e-mail do responsável e o aviso de nome repetido")
    void consultarAnalise_deveDevolverDadosVersaoEmailENomesRepetidos() {
        Organizacao analisada = organizacao(StatusOrganizacao.PENDENTE, null);
        analisada.setVersao(4L);
        analisada.getUsuario().setEmail("ana@exemplo.com");
        Organizacao imitada = organizacao(12L, StatusOrganizacao.APROVADA, null);
        imitada.setNome("COLETIVO TRAVESSIA");
        Organizacao semResponsavel = organizacao(20L, StatusOrganizacao.REJEITADA, null);
        semResponsavel.setNome("Coletivo Travéssia");
        semResponsavel.setUsuario(null);
        DecisaoOrganizacao rejeicao = decisao(analisada, StatusOrganizacao.REJEITADA, ID_DO_ADMIN, LocalDateTime.of(2026, 11, 25, 14, 15));
        rejeicao.setMotivo(MOTIVO);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(analisada));
        when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(idsIguaisA(ID_DA_ORGANIZACAO))).thenReturn(List.of(rejeicao));
        Organizacao outra = organizacao(15L, StatusOrganizacao.APROVADA, null);
        outra.setNome("Associação Nova Aurora");
        // RS-48 (fatia 4): a consulta traz todas as outras, e o service fica só com as de mesma chave
        when(organizacaoRepository.findByIdNotOrderByIdAsc(ID_DA_ORGANIZACAO)).thenReturn(List.of(imitada, outra, semResponsavel));

        AnaliseOrganizacaoResponse analise = service.consultarAnalise(ID_DA_ORGANIZACAO);

        assertThat(analise.organizacao().nome()).isEqualTo("Coletivo Travessia");
        assertThat(analise.organizacao().descricao()).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(analise.organizacao().cidade()).isEqualTo("Olinda");
        assertThat(analise.organizacao().uf()).isEqualTo(Uf.PE);
        assertThat(analise.organizacao().link()).isEqualTo(LINK_ANTIGO);
        assertThat(analise.organizacao().ultimaDecisao().decisao()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(analise.organizacao().ultimaDecisao().motivo()).isEqualTo(MOTIVO);
        assertThat(analise.versao()).isEqualTo(4L);
        assertThat(analise.emailResponsavel()).isEqualTo("ana@exemplo.com");
        assertThat(analise.nomesRepetidos()).containsExactly(
                new NomeRepetidoResponse("COLETIVO TRAVESSIA", StatusOrganizacao.APROVADA),
                new NomeRepetidoResponse("Coletivo Travéssia", StatusOrganizacao.REJEITADA));
        // é uma leitura: não grava nada
        verify(organizacaoRepository, never()).save(any());
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-08 / CA-21, RS-48: sem outra organização de nome igual e sem decisão, nomesRepetidos vem vazia e ultimaDecisao nula")
    void consultarAnalise_deveDevolverListaVazia_quandoNomeUnico() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(idsIguaisA(ID_DA_ORGANIZACAO))).thenReturn(List.of());
        when(organizacaoRepository.findByIdNotOrderByIdAsc(ID_DA_ORGANIZACAO)).thenReturn(List.of());

        AnaliseOrganizacaoResponse analise = service.consultarAnalise(ID_DA_ORGANIZACAO);

        assertThat(analise.nomesRepetidos()).isEmpty();
        assertThat(analise.organizacao().ultimaDecisao()).isNull();
        assertThat(analise.versao()).isZero();
    }

    @Test
    @DisplayName("RS-48: consulta de análise de organização que não existe ou sem responsável responde 404")
    void consultarAnalise_deveLancarNaoEncontrado_quandoNaoExisteOuSemResponsavel() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class, () -> service.consultarAnalise(ID_DA_ORGANIZACAO));

        verify(organizacaoRepository, never()).findByIdNotOrderByIdAsc(any());
    }

    static Stream<Arguments> nomesDeMesmaChave() {
        return Stream.of(
                Arguments.of("Coletivo Travessia", "coletivo-travessia", true),
                Arguments.of("Coletivo  Travéssia ", "COLETIVO TRAVESSIA", true),
                Arguments.of("Coletivo\u200B Travessia", "Coletivo Travessia!", true),
                Arguments.of("Coletivo Travessia", "Coletivo Travessia 2", false),
                Arguments.of("Coletivo Travessia 1", "Coletivo Travessia 2", false));
    }

    @ParameterizedTest(name = "\"{0}\" e \"{1}\": repetido {2}")
    @MethodSource("nomesDeMesmaChave")
    @DisplayName("RS-48: a busca de nome repetido compara pela chave, dos dois lados (RF-08 / CA-21)")
    void consultarAnalise_deveCompararPelaChaveDosDoisLados(String nomeDaAnalisada, String nomeDaOutra, boolean repetido) {
        Organizacao analisada = organizacao(StatusOrganizacao.PENDENTE, null);
        analisada.setNome(nomeDaAnalisada);
        Organizacao outra = organizacao(12L, StatusOrganizacao.APROVADA, null);
        outra.setNome(nomeDaOutra);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(analisada));
        when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(idsIguaisA(ID_DA_ORGANIZACAO))).thenReturn(List.of());
        when(organizacaoRepository.findByIdNotOrderByIdAsc(ID_DA_ORGANIZACAO)).thenReturn(List.of(outra));

        AnaliseOrganizacaoResponse analise = service.consultarAnalise(ID_DA_ORGANIZACAO);

        if (repetido) {
            // o aviso mostra o nome como está gravado na outra organização
            assertThat(analise.nomesRepetidos()).containsExactly(new NomeRepetidoResponse(nomeDaOutra, StatusOrganizacao.APROVADA));
        } else {
            assertThat(analise.nomesRepetidos()).isEmpty();
        }
    }

    // ---------- RS-16: nome da organização normalizado (fatia 4) ----------

    private static final String MENSAGEM_NOME_VAZIO = "Informe o nome da organização.";
    private static final String MENSAGEM_NOME_TAMANHO = "O nome deve ter de 2 a 120 caracteres.";
    private static final String MENSAGEM_NOME_SEM_LETRA = "Escreva o nome com pelo menos uma letra.";

    static Stream<Arguments> nomesInvalidosDepoisDeNormalizar() {
        return Stream.of(
                Arguments.of("só invisíveis", "\u200B\u202E\uFEFF", MENSAGEM_NOME_VAZIO),
                Arguments.of("só U+00A0", "\u00A0\u00A0\u00A0", MENSAGEM_NOME_VAZIO),
                Arguments.of("1 letra e invisíveis", "A\u200B\u200B", MENSAGEM_NOME_TAMANHO),
                Arguments.of("121 letras", "a".repeat(121), MENSAGEM_NOME_TAMANHO),
                Arguments.of("121 depois de reduzir os espaços", "a".repeat(60) + "   " + "b".repeat(60), MENSAGEM_NOME_TAMANHO),
                Arguments.of("sem letra", "123 456", MENSAGEM_NOME_SEM_LETRA),
                Arguments.of("só pontuação", "-- !! --", MENSAGEM_NOME_SEM_LETRA));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesInvalidosDepoisDeNormalizar")
    @DisplayName("RS-16: nome da organização vazio, fora de 2 a 120 ou sem letra depois de normalizado é recusado no cadastro em organizacao.nome, sem criar usuário (RF-03 / CA-13)")
    void cadastrar_deveRecusarNomeInvalidoDepoisDeNormalizar(String caso, String nome, String mensagem) {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, () -> service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao(nome), null)));

        assertThat(erro.getCampo()).isEqualTo("organizacao.nome");
        assertThat(erro.getMessage()).isEqualTo(mensagem);
        verify(usuarioService, never()).criarUsuario(any(), any());
        verify(organizacaoRepository, never()).save(any());
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesInvalidosDepoisDeNormalizar")
    @DisplayName("RS-16: nome da organização vazio, fora de 2 a 120 ou sem letra depois de normalizado é recusado na edição em nome, e nada é gravado (RF-07 / CA-4)")
    void atualizarMinha_deveRecusarNomeInvalidoDepoisDeNormalizar(String caso, String nome, String mensagem) {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizarMinha(dadosDaOrganizacao(nome), ID_DO_RESPONSAVEL));

        assertThat(erro.getCampo()).isEqualTo("nome");
        assertThat(erro.getMessage()).isEqualTo(mensagem);
        verify(organizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RS-16: o nome da organização é gravado e devolvido normalizado, no cadastro e na edição (RF-03 / CA-13)")
    void cadastrarEAtualizar_devemGravarONomeNormalizado() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(usuarioResponsavel());
        saveDevolveOArgumento();

        OrganizacaoResponse cadastrada = service.cadastrar(new CadastroOrganizacaoRequest(dadosDoResponsavel,
                dadosDaOrganizacao("\u202EColetivo\u00A0\u00A0Tra\u200Bvessia\t"), null));

        assertThat(cadastrada.nome()).isEqualTo("Coletivo Travessia");
        assertThat(organizacaoGravada().getNome()).isEqualTo("Coletivo Travessia");

        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));

        OrganizacaoResponse editada = service.atualizarMinha(dadosDaOrganizacao("Associação\u3000Nova \uFEFFAurora"), ID_DO_RESPONSAVEL);

        assertThat(editada.nome()).isEqualTo("Associação Nova Aurora");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @org.junit.jupiter.params.provider.ValueSource(strings = {"COLETIVO TRAVÉSSIA", "coletivo-travessia", "Coletivo\u200B  Travessia!"})
    @DisplayName("RS-35: nome de mesma chave em organização aprovada é aceito e o nome gravado não muda (RF-07 / CA-2)")
    void atualizarMinha_deveAceitarSemMudarONome_quandoAprovadaEnviaNomeDeMesmaChave(String nome) {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao(nome), ID_DO_RESPONSAVEL);

        assertThat(organizacaoGravada().getNome()).isEqualTo("Coletivo Travessia");
        assertThat(resposta.nome()).isEqualTo("Coletivo Travessia");
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
    }

    @Test
    @DisplayName("RS-35: em organização aprovada, nome com outro número é outra chave e é recusado no campo nome (RF-07 / CA-6)")
    void atualizarMinha_deveRecusar_quandoAprovadaMudaONumeroDoNome() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizarMinha(dadosDaOrganizacao("Coletivo Travessia 2"), ID_DO_RESPONSAVEL));

        assertThat(erro.getCampo()).isEqualTo("nome");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_NOME_BLOQUEADO);
        verify(organizacaoRepository, never()).save(any());
    }

    // ---------- fatia 6: lista "Conta excluída" (UC-25) ----------

    @Test
    @DisplayName("RF-08 / CA-33: com contaExcluida, a lista lê só as organizações sem responsável e ignora o status")
    void listar_deveLerSoAsSemResponsavel_quandoContaExcluida() {
        Organizacao semResponsavel = organizacao(20L, StatusOrganizacao.APROVADA, null);
        semResponsavel.setUsuario(null);
        when(organizacaoRepository.findByUsuarioIsNull(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(semResponsavel), PageRequest.of(2, 15), 31));
        Pageable doCliente = PageRequest.of(2, 15, Sort.by(Sort.Direction.DESC, "nome"));

        Page<OrganizacaoResponse> pagina = service.listar(StatusOrganizacao.PENDENTE, true, doCliente);

        assertThat(pagina.getContent()).extracting(OrganizacaoResponse::nome).containsExactly("Coletivo Travessia");
        assertThat(pagina.getContent()).extracting(OrganizacaoResponse::status).containsExactly(StatusOrganizacao.APROVADA);
        // RS-26: o sort do cliente não chega à consulta
        verify(organizacaoRepository).findByUsuarioIsNull(PageRequest.of(2, 15, Sort.by(Sort.Direction.ASC, "id")));
        verify(organizacaoRepository, never()).findByStatusAndUsuarioIsNotNull(any(), any());
        verify(organizacaoRepository, never()).findByUsuarioIsNotNull(any());
    }

    @Test
    @DisplayName("RF-08 / CA-33: sem contaExcluida, a lista não lê as organizações sem responsável")
    void listar_naoDeveLerAsSemResponsavel_quandoContaExcluidaFalso() {
        when(organizacaoRepository.findByUsuarioIsNotNull(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

        service.listar(null, false, PageRequest.of(0, 20));

        verify(organizacaoRepository, never()).findByUsuarioIsNull(any());
    }

    // ---------- fatia 6: CNPJ (RS-52, ADR-039) ----------

    private static final String CNPJ = "11222333000181";
    private static final String CNPJ_ALFANUMERICO = "12ABC34501DE35";
    private static final String MENSAGEM_SO_CNPJ = "Marque pelo menos um item além do CNPJ.";
    private static final String MENSAGEM_SEM_CNPJ = "Esta organização não informou CNPJ.";
    private static final String MENSAGEM_CNPJ_JA_CONFERIDO =
            "Este CNPJ já foi conferido para outra organização: Coletivo Travessia. Confira os dados antes de aprovar.";

    private static Organizacao comCnpj(Organizacao organizacao, String cnpj) {
        ReflectionTestUtils.setField(organizacao, "cnpj", cnpj);
        return organizacao;
    }

    private static Object cnpjDe(Object entidade) {
        return ReflectionTestUtils.getField(entidade, "cnpj");
    }

    private static DecisaoOrganizacao aprovacaoComSelo(Organizacao organizacao, String cnpjCopiado) {
        DecisaoOrganizacao decisao = decisao(organizacao, StatusOrganizacao.APROVADA, ID_DO_ADMIN, AGORA.minusDays(3));
        decisao.setConferencias(new HashSet<>(List.of(ConferenciaAprovacao.CONTATO, ConferenciaAprovacao.CNPJ_CONFERIDO)));
        ReflectionTestUtils.setField(decisao, "cnpj", cnpjCopiado);
        return decisao;
    }

    private static OrganizacaoRequest dadosComCnpj(String cnpj) {
        return new OrganizacaoRequest("Coletivo Travessia", DESCRICAO, "Recife", "PE", "https://exemplo.org", cnpj);
    }

    @Test
    @DisplayName("RS-52: o CNPJ é gravado sem pontuação e em maiúsculas, e a resposta do cadastro público não traz o número")
    void cadastrar_deveGravarCnpjNormalizado_eResponderSemONumero() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(usuarioResponsavel());
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosComCnpj(" 11.222.333/0001-81 "), null));

        assertThat(cnpjDe(organizacaoGravada())).isEqualTo(CNPJ);
        assertThat(resposta.cnpj()).isNull();
    }

    static Stream<Arguments> cnpjsDoPerfil() {
        return Stream.of(
                Arguments.of("12.abc.345/01de-35", CNPJ_ALFANUMERICO),
                Arguments.of("11222333000181", CNPJ),
                Arguments.of("   ", null),
                Arguments.of("", null),
                Arguments.of(null, null));
    }

    @ParameterizedTest(name = "\"{0}\" grava {1}")
    @MethodSource("cnpjsDoPerfil")
    @DisplayName("RS-52: o perfil grava o CNPJ normalizado, e sem CNPJ grava nulo; a própria organização recebe o número")
    void atualizarMinha_deveGravarCnpjNormalizado(String enviado, String gravado) {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(comCnpj(organizacao(StatusOrganizacao.PENDENTE, null), "99888777000166")));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosComCnpj(enviado), ID_DO_RESPONSAVEL);

        assertThat(cnpjDe(organizacaoGravada())).isEqualTo(gravado);
        assertThat(resposta.cnpj()).isEqualTo(gravado);
    }

    @Test
    @DisplayName("RF-07 / CA-7, RS-52: na APROVADA, trocar o CNPJ é aceito e ela continua APROVADA")
    void atualizarMinha_deveAceitarTrocaDeCnpj_eManterAprovada() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(comCnpj(organizacao(StatusOrganizacao.APROVADA, null), CNPJ)));
        saveDevolveOArgumento();

        service.atualizarMinha(dadosComCnpj(CNPJ_ALFANUMERICO), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(cnpjDe(gravada)).isEqualTo(CNPJ_ALFANUMERICO);
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.APROVADA);
    }

    @Test
    @DisplayName("RS-52: CNPJ já usado por outra organização é aceito, sem consultar as outras")
    void atualizarMinha_deveAceitarCnpjRepetido_semConsultarAsOutras() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        saveDevolveOArgumento();

        service.atualizarMinha(dadosComCnpj(CNPJ), ID_DO_RESPONSAVEL);

        assertThat(cnpjDe(organizacaoGravada())).isEqualTo(CNPJ);
        verify(organizacaoRepository, never()).findByCnpjStartingWithAndIdNotOrderByIdAsc(any(), any());
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(value = StatusOrganizacao.class, names = {"PENDENTE", "APROVADA"})
    @DisplayName("RF-08 / CA-37: só CNPJ_CONFERIDO responde 400 com Marque pelo menos um item além do CNPJ., antes da conferência de CNPJ gravado")
    void aprovar_deveRecusarSoACaixaDoCnpj_antesDoCnpjGravadoEDoStatus(StatusOrganizacao status) {
        // sem CNPJ gravado e fora de PENDENTE: mesmo assim a mensagem é a de só a caixa do CNPJ
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(status, null)));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.aprovar(ID_DA_ORGANIZACAO, aprovacao(OBSERVACAO, 0L, "CNPJ_CONFERIDO"), ID_DO_ADMIN));

        assertThat(erro.getCampo()).isEqualTo("conferencias");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_SO_CNPJ);
        nadaGravadoNaOrganizacao();
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-08 / CA-37: o 404 e o tamanho da observação vêm antes da regra da caixa do CNPJ")
    void aprovar_deveConferirO404EAObservacaoAntesDaCaixaDoCnpj() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(99L)).thenReturn(Optional.empty());
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));

        assertThrows(NaoEncontradoException.class,
                () -> service.aprovar(99L, aprovacao(OBSERVACAO, 0L, "CNPJ_CONFERIDO"), ID_DO_ADMIN));
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.aprovar(ID_DA_ORGANIZACAO, aprovacao("Curta", 0L, "CNPJ_CONFERIDO"), ID_DO_ADMIN));

        assertThat(erro.getCampo()).isEqualTo("observacao");
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(value = StatusOrganizacao.class, names = {"PENDENTE", "REJEITADA"})
    @DisplayName("RS-52, RS-15: a conferência do CNPJ sem CNPJ gravado responde 400 Esta organização não informou CNPJ., antes do status")
    void aprovar_deveRecusarACaixaDoCnpj_quandoOrganizacaoSemCnpj(StatusOrganizacao status) {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(status, null)));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, () -> service.aprovar(ID_DA_ORGANIZACAO,
                aprovacao(OBSERVACAO, 0L, "CONTATO", "CNPJ_CONFERIDO"), ID_DO_ADMIN));

        assertThat(erro.getCampo()).isEqualTo("conferencias");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_SEM_CNPJ);
        nadaGravadoNaOrganizacao();
    }

    @Test
    @DisplayName("RS-52, RS-12: a aprovação guarda a cópia do CNPJ gravado, e a última decisão confere o selo só com o mesmo número")
    void aprovar_deveGuardarACopiaDoCnpj_comAConferencia() {
        Organizacao pendente = comCnpj(organizacao(StatusOrganizacao.PENDENTE, null), CNPJ);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(pendente));
        when(organizacaoRepository.findByCnpjStartingWithAndIdNotOrderByIdAsc("11222333", ID_DA_ORGANIZACAO))
                .thenReturn(List.of());
        saveAndFlushDevolveOArgumento();

        service.aprovar(ID_DA_ORGANIZACAO, aprovacao(OBSERVACAO, 0L, "CONTATO", "CNPJ_CONFERIDO"), ID_DO_ADMIN);

        DecisaoOrganizacao decisao = decisaoGravada();
        assertThat(cnpjDe(decisao)).isEqualTo(CNPJ);
        assertThat(decisao.getConferencias()).contains(ConferenciaAprovacao.CNPJ_CONFERIDO);
        assertThat(decisao.confereCnpj(CNPJ)).isTrue();
        assertThat(decisao.confereCnpj(CNPJ_ALFANUMERICO)).isFalse();
    }

    @Test
    @DisplayName("RS-52: a rejeição também guarda a cópia do CNPJ, e com ela a última decisão não confere o selo")
    void rejeitar_deveGuardarACopiaDoCnpj() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(comCnpj(organizacao(StatusOrganizacao.APROVADA, null), CNPJ)));
        saveAndFlushDevolveOArgumento();

        service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);

        DecisaoOrganizacao decisao = decisaoGravada();
        assertThat(cnpjDe(decisao)).isEqualTo(CNPJ);
        assertThat(decisao.confereCnpj(CNPJ)).isFalse();
    }

    @Test
    @DisplayName("RS-52: aprovar com a conferência um CNPJ que outra organização com selo já tem lança conflito com o nome dela, e nada é gravado")
    void aprovar_deveLancarConflito_quandoOutraComResponsavelJaTemOSelo() {
        Organizacao analisada = comCnpj(organizacao(StatusOrganizacao.PENDENTE, null), CNPJ);
        analisada.setNome("Coletivo Travessia Recife");
        Organizacao mesmaRaizOutroNumero = comCnpj(organizacao(11L, StatusOrganizacao.APROVADA, null), "11222333000262");
        mesmaRaizOutroNumero.setNome("Filial Travessia");
        Organizacao comOSelo = comCnpj(organizacao(12L, StatusOrganizacao.APROVADA, null), CNPJ);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(analisada));
        when(organizacaoRepository.findByCnpjStartingWithAndIdNotOrderByIdAsc("11222333", ID_DA_ORGANIZACAO))
                .thenReturn(List.of(mesmaRaizOutroNumero, comOSelo));
        when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(anyCollection())).thenReturn(List.of(
                aprovacaoComSelo(mesmaRaizOutroNumero, "11222333000262"), aprovacaoComSelo(comOSelo, CNPJ)));

        ConflitoException erro = assertThrows(ConflitoException.class, () -> service.aprovar(ID_DA_ORGANIZACAO,
                aprovacao(OBSERVACAO, 0L, "CONTATO", "CNPJ_CONFERIDO"), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_CNPJ_JA_CONFERIDO);
        assertThat(analisada.getStatus()).isEqualTo(StatusOrganizacao.PENDENTE);
        nadaGravadoNaOrganizacao();
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    static Stream<Arguments> outrasQueNaoSeguramOCnpj() {
        return Stream.of(
                Arguments.of("de conta excluída, com selo", true, true, CNPJ),
                Arguments.of("com responsável, aprovada sem a conferência do CNPJ", false, false, CNPJ),
                Arguments.of("com responsável, conferida com outro número e depois trocada", false, true, "99888777000166"));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("outrasQueNaoSeguramOCnpj")
    @DisplayName("RS-52: organização de conta excluída, ou sem o selo sobre o número, não segura o CNPJ conferido")
    void aprovar_deveAprovar_quandoAOutraNaoSeguraOCnpj(String caso, boolean contaExcluida, boolean comConferencia,
            String cnpjCopiado) {
        Organizacao analisada = comCnpj(organizacao(StatusOrganizacao.PENDENTE, null), CNPJ);
        Organizacao outra = comCnpj(organizacao(12L, StatusOrganizacao.APROVADA, null), CNPJ);
        if (contaExcluida) {
            outra.setUsuario(null);
        }
        DecisaoOrganizacao ultimaDaOutra = aprovacaoComSelo(outra, cnpjCopiado);
        if (!comConferencia) {
            ultimaDaOutra.setConferencias(new HashSet<>(List.of(ConferenciaAprovacao.CONTATO)));
        }
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(analisada));
        when(organizacaoRepository.findByCnpjStartingWithAndIdNotOrderByIdAsc("11222333", ID_DA_ORGANIZACAO))
                .thenReturn(List.of(outra));
        lenient().when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(anyCollection())).thenReturn(List.of(ultimaDaOutra));
        saveAndFlushDevolveOArgumento();

        OrganizacaoResponse resposta = service.aprovar(ID_DA_ORGANIZACAO,
                aprovacao(OBSERVACAO, 0L, "CONTATO", "CNPJ_CONFERIDO"), ID_DO_ADMIN);

        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(cnpjDe(decisaoGravada())).isEqualTo(CNPJ);
    }

    @Test
    @DisplayName("RF-08 / CA-39: sem a conferência do CNPJ, a aprovação não consulta as outras e é aceita mesmo com o número conferido em outra")
    void aprovar_naoDeveConsultarAsOutras_semAConferenciaDoCnpj() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(comCnpj(organizacao(StatusOrganizacao.PENDENTE, null), CNPJ)));
        saveAndFlushDevolveOArgumento();

        OrganizacaoResponse resposta = service.aprovar(ID_DA_ORGANIZACAO, aprovacaoValida(), ID_DO_ADMIN);

        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(cnpjDe(decisaoGravada())).isEqualTo(CNPJ);
        verify(organizacaoRepository, never()).findByCnpjStartingWithAndIdNotOrderByIdAsc(any(), any());
    }

    @Test
    @DisplayName("RS-52, RS-48: a consulta de análise traz o CNPJ e avisa quando outra organização tem o mesmo número ou a mesma raiz, inclusive a de conta excluída")
    void consultarAnalise_deveTrazerOCnpjEOsRepetidosPelaRaiz() {
        Organizacao analisada = comCnpj(organizacao(StatusOrganizacao.PENDENTE, null), CNPJ);
        Organizacao mesmoNumero = comCnpj(organizacao(12L, StatusOrganizacao.APROVADA, null), CNPJ);
        mesmoNumero.setNome("Associação Nova Aurora");
        Organizacao mesmaRaizSemResponsavel = comCnpj(organizacao(20L, StatusOrganizacao.REJEITADA, null), "11222333000262");
        mesmaRaizSemResponsavel.setNome("Filial Travessia");
        mesmaRaizSemResponsavel.setUsuario(null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(analisada));
        when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(anyCollection())).thenReturn(List.of());
        when(organizacaoRepository.findByIdNotOrderByIdAsc(ID_DA_ORGANIZACAO)).thenReturn(List.of());
        when(organizacaoRepository.findByCnpjStartingWithAndIdNotOrderByIdAsc("11222333", ID_DA_ORGANIZACAO))
                .thenReturn(List.of(mesmoNumero, mesmaRaizSemResponsavel));

        AnaliseOrganizacaoResponse analise = service.consultarAnalise(ID_DA_ORGANIZACAO);

        assertThat(analise.organizacao().cnpj()).isEqualTo(CNPJ);
        assertThat(analise.cnpjsRepetidos()).containsExactly(
                new NomeRepetidoResponse("Associação Nova Aurora", StatusOrganizacao.APROVADA),
                new NomeRepetidoResponse("Filial Travessia", StatusOrganizacao.REJEITADA));
    }

    @Test
    @DisplayName("RF-08 / CA-38: sem CNPJ, a análise não consulta os repetidos e a lista vem vazia")
    void consultarAnalise_naoDeveConsultarRepetidos_quandoSemCnpj() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(anyCollection())).thenReturn(List.of());
        when(organizacaoRepository.findByIdNotOrderByIdAsc(ID_DA_ORGANIZACAO)).thenReturn(List.of());

        AnaliseOrganizacaoResponse analise = service.consultarAnalise(ID_DA_ORGANIZACAO);

        assertThat(analise.cnpjsRepetidos()).isEmpty();
        assertThat(analise.organizacao().cnpj()).isNull();
        verify(organizacaoRepository, never()).findByCnpjStartingWithAndIdNotOrderByIdAsc(any(), any());
    }

    // ---------- cidade pela lista do IBGE (UC-02; UC-14, diagrama 2; RS-16, RS-57) ----------

    private static final String CIDADE_FORA_DA_LISTA = MunicipiosDeTeste.CIDADE_FORA_DA_LISTA;
    private static final String SEM_CIDADE = "Informe a cidade.";

    private static Object codigoIbge(Organizacao organizacao) {
        return ReflectionTestUtils.getField(organizacao, "codigoIbge");
    }

    private static OrganizacaoRequest dadosComCidade(String cidade, String uf) {
        return new OrganizacaoRequest("Coletivo Travessia", DESCRICAO, cidade, uf, "https://exemplo.org", null);
    }

    private static CadastroOrganizacaoRequest cadastroComCidade(String cidade, String uf) {
        return new CadastroOrganizacaoRequest(responsavel(LocalDate.of(1990, 5, 10)), dadosComCidade(cidade, uf), null);
    }

    /** A organização da sessão, PENDENTE, com a cidade, a UF e o código dados (código nulo é o dado antigo). */
    private Organizacao daSessaoCom(String cidade, Uf uf, Integer codigo) {
        Organizacao organizacao = organizacao(StatusOrganizacao.PENDENTE, null);
        organizacao.setCidade(cidade);
        organizacao.setUf(uf);
        ReflectionTestUtils.setField(organizacao, "codigoIbge", codigo);
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL)).thenReturn(Optional.of(organizacao));
        return organizacao;
    }

    @Test
    @DisplayName("RF-03 / CA-16, RS-57, RS-16: o cadastro normaliza a cidade, confere na lista da UF antes de criar o responsável e grava o nome e o código da lista")
    void cadastrar_deveResolverACidadeAntesDoResponsavelEGravarNomeECodigoDaLista() {
        CadastroOrganizacaoRequest pedido = cadastroComCidade("  embu​   guacu ", "SP");
        when(usuarioService.criarUsuario(pedido.responsavel(), Perfil.ORGANIZACAO)).thenReturn(usuarioResponsavel());
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.cadastrar(pedido);

        InOrder ordem = inOrder(municipioService, usuarioService);
        ordem.verify(municipioService).resolver(Uf.SP, "embu guacu");
        ordem.verify(usuarioService).criarUsuario(pedido.responsavel(), Perfil.ORGANIZACAO);
        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getCidade()).isEqualTo("Embu-Guaçu");
        assertThat(gravada.getUf()).isEqualTo(Uf.SP);
        assertThat(codigoIbge(gravada)).isEqualTo(3515103);
        assertThat(resposta.cidade()).isEqualTo("Embu-Guaçu");
        assertThat(resposta.cidadeForaDaLista()).isFalse();
    }

    @ParameterizedTest(name = "\"{0}\" com {1}")
    @CsvSource(delimiter = '|', value = {"Xyzópolis|PE", "Salvador|PE", "Recife 2|PE", "Olinda|SP", "Ceilândia|DF"})
    @DisplayName("RF-03 / CA-16, RS-57: no cadastro, cidade fora da lista da UF sai em organizacao.cidade com a mensagem da lista, sem criar o responsável nem a organização")
    void cadastrar_deveRepassarErroEmOrganizacaoCidade_quandoForaDaLista(String cidade, String uf) {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.cadastrar(cadastroComCidade(cidade, uf)));

        assertThat(erro.getCampo()).isEqualTo("organizacao.cidade");
        assertThat(erro.getMessage()).isEqualTo(CIDADE_FORA_DA_LISTA);
        verifyNoInteractions(usuarioService);
        verify(organizacaoRepository, never()).save(any());
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"", "   ", "​", " 　"})
    @DisplayName("RF-03 / CA-16, RS-16: no cadastro, cidade vazia depois de normalizada sai em organizacao.cidade com \"Informe a cidade.\", sem consultar a lista")
    void cadastrar_deveRecusarCidadeVazia(String cidade) {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.cadastrar(cadastroComCidade(cidade, "PE")));

        assertThat(erro.getCampo()).isEqualTo("organizacao.cidade");
        assertThat(erro.getMessage()).isEqualTo(SEM_CIDADE);
        verifyNoInteractions(municipioService, usuarioService);
        verify(organizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-07 / CA-8, RS-57: a edição do perfil com código confere a cidade na lista e grava o nome e o código dela")
    void atualizarMinha_deveResolverACidadeEGravarNomeECodigoDaLista() {
        daSessaoCom("Recife", Uf.PE, 2611606);
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosComCidade(" olinda ", "PE"), ID_DO_RESPONSAVEL);

        verify(municipioService).resolver(Uf.PE, "olinda");
        verify(municipioService, never()).buscar(any(), any());
        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getCidade()).isEqualTo("Olinda");
        assertThat(codigoIbge(gravada)).isEqualTo(2609600);
        assertThat(resposta.cidadeForaDaLista()).isFalse();
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"", "   ", "​"})
    @DisplayName("RF-07 / CA-8, RS-16: na edição do perfil, cidade vazia sai em cidade com \"Informe a cidade.\" e nada é gravado")
    void atualizarMinha_deveRecusarCidadeVazia(String cidade) {
        Organizacao gravada = daSessaoCom("Recife", Uf.PE, 2611606);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizarMinha(dadosComCidade(cidade, "PE"), ID_DO_RESPONSAVEL));

        assertThat(erro.getCampo()).isEqualTo("cidade");
        assertThat(erro.getMessage()).isEqualTo(SEM_CIDADE);
        verifyNoInteractions(municipioService);
        nadaGravadoNaOrganizacao();
        assertThat(gravada.getCidade()).isEqualTo("Recife");
    }

    @Test
    @DisplayName("RS-35, RS-16: na organização aprovada, o 400 do nome vem antes da conferência da cidade")
    void atualizarMinha_deveRecusarONomeAntesDeConferirACidade() {
        Organizacao aprovada = organizacao(StatusOrganizacao.APROVADA, null);
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL)).thenReturn(Optional.of(aprovada));
        OrganizacaoRequest pedido = new OrganizacaoRequest("Associação Nova Aurora", DESCRICAO, "Xyzópolis", "PE",
                "https://exemplo.org", null);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizarMinha(pedido, ID_DO_RESPONSAVEL));

        assertThat(erro.getCampo()).isEqualTo("nome");
        verifyNoInteractions(municipioService);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Recife 2", "recife 2", " RECIFE  2 "})
    @DisplayName("RS-16: dado antigo sem mudança é aceito e continua sinalizado")
    void atualizarMinha_deveAceitarDadoAntigoSemMudanca(String enviada) {
        daSessaoCom("Recife 2", Uf.PE, null);
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosComCidade(enviada, "PE"), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife 2");
        assertThat(gravada.getUf()).isEqualTo(Uf.PE);
        assertThat(codigoIbge(gravada)).isNull();
        assertThat(gravada.cidadeForaDaLista()).isTrue();
        assertThat(resposta.cidade()).isEqualTo("Recife 2");
        assertThat(resposta.cidadeForaDaLista()).isTrue();
        verify(municipioService, never()).resolver(any(), any());
    }

    @ParameterizedTest(name = "\"{0}\" ({1}) com \"{2}\" ({3}) grava \"{4}\"")
    @CsvSource(delimiter = '|', value = {
            "Recife 2|PE|Recife|PE|Recife|2611606",
            "Recif|PE|Recife|PE|Recife|2611606",
            "São  Paulo|SP|São  Paulo|SP|São Paulo|3550308",
            "recife|PE|RECIFE|PE|Recife|2611606"})
    @DisplayName("RS-16: dado antigo é corrigido quando a cidade enviada resolve, e recusado quando muda e não resolve (correção)")
    void atualizarMinha_deveCorrigirDadoAntigo_quandoACidadeEnviadaResolve(String gravadaAntes, Uf ufGravada, String enviada,
            String ufEnviada, String nomeDaLista, int codigo) {
        daSessaoCom(gravadaAntes, ufGravada, null);
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosComCidade(enviada, ufEnviada), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getCidade()).isEqualTo(nomeDaLista);
        assertThat(codigoIbge(gravada)).isEqualTo(codigo);
        assertThat(gravada.cidadeForaDaLista()).isFalse();
        assertThat(resposta.cidadeForaDaLista()).isFalse();
    }

    @ParameterizedTest(name = "\"{0}\" ({1}, código {2}) com \"{3}\" ({4})")
    @CsvSource(delimiter = '|', nullValues = "nulo", value = {
            "Recife 2|PE|nulo|Olinda 2|PE",
            "Recife 2|PE|nulo|Recife 2|PB",
            "Recif|PE|nulo|Recif|SP",
            "Recif|PE|nulo|Ceilândia|PE",
            "Recife|PE|2611606|Recife 2|PE",
            "Recife|PE|2611606|Ceilândia|PE",
            "Recife|PE|2611606|Recife|SP"})
    @DisplayName("RS-16: dado antigo é corrigido quando a cidade enviada resolve, e recusado quando muda e não resolve (recusa); o atalho não vale para registro com código")
    void atualizarMinha_deveRecusar_quandoACidadeMudaENaoResolve(String gravadaAntes, Uf ufGravada, Integer codigo,
            String enviada, String ufEnviada) {
        Organizacao organizacao = daSessaoCom(gravadaAntes, ufGravada, codigo);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizarMinha(dadosComCidade(enviada, ufEnviada), ID_DO_RESPONSAVEL));

        assertThat(erro.getCampo()).isEqualTo("cidade");
        assertThat(erro.getMessage()).isEqualTo(CIDADE_FORA_DA_LISTA);
        nadaGravadoNaOrganizacao();
        assertThat(organizacao.getCidade()).isEqualTo(gravadaAntes);
        assertThat(organizacao.getUf()).isEqualTo(ufGravada);
        assertThat(codigoIbge(organizacao)).isEqualTo(codigo);
        assertThat(organizacao.getEditadoEm()).isNull();
    }

    @Test
    @DisplayName("RF-08 / CA-40, RS-48: aprovar a organização com cidade fora da lista não consulta a lista nem muda cidade, UF ou código, e a resposta traz a marca")
    void aprovar_naoDeveTocarNaCidade_quandoCidadeForaDaLista() {
        Organizacao pendente = organizacao(StatusOrganizacao.PENDENTE, null);
        pendente.setCidade("Recif");
        ReflectionTestUtils.setField(pendente, "codigoIbge", null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(pendente));
        saveAndFlushDevolveOArgumento();

        OrganizacaoResponse resposta = service.aprovar(ID_DA_ORGANIZACAO, aprovacaoValida(), ID_DO_ADMIN);

        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.cidadeForaDaLista()).isTrue();
        Organizacao gravada = organizacaoGravadaNaDecisao();
        assertThat(gravada.getCidade()).isEqualTo("Recif");
        assertThat(gravada.getUf()).isEqualTo(Uf.PE);
        assertThat(codigoIbge(gravada)).isNull();
        verifyNoInteractions(municipioService);
    }
}
