package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InOrder;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.dto.BuscaUsuariosRequest;
import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.UsuarioResponse;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.dto.ExclusaoContaRequest;
import br.com.tsugira.dto.SenhaRequest;
import br.com.tsugira.dto.SituacaoUsuarioRequest;
import br.com.tsugira.dto.UsuarioRequest;
import br.com.tsugira.exception.MuitasTentativasException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.AcaoUsuario;
import br.com.tsugira.model.ConferenciaAprovacao;
import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.DecisaoUsuario;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.repository.DecisaoOrganizacaoRepository;
import br.com.tsugira.repository.DecisaoUsuarioRepository;
import br.com.tsugira.repository.InscricaoRepository;
import br.com.tsugira.repository.OrganizacaoRepository;
import br.com.tsugira.repository.RedefinicaoSenhaRepository;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 0);
    private static final String MENSAGEM_IDADE = "É preciso ter 18 anos ou mais para se cadastrar.";
    private static final String MENSAGEM_IDADE_MAXIMA = "A data indica mais de 120 anos. Confira o ano de nascimento.";

    @Mock
    private UsuarioRepository usuarioRepository;

    @Spy
    private PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // RS-34: o relógio do servidor, fixado em 2026-12-01 (fuso de Brasília)
    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(AGORA);

    // ---------- dependências da fatia 6 (classes.md, UsuarioService) ----------

    @Mock
    private OrganizacaoRepository organizacaoRepository;

    @Mock
    private OportunidadeService oportunidadeService;

    @Mock
    private InscricaoRepository inscricaoRepository;

    @Mock
    private RedefinicaoSenhaRepository redefinicaoSenhaRepository;

    @Mock
    private DecisaoUsuarioRepository decisaoUsuarioRepository;

    // RS-52: a exclusão da conta da organização apaga a cópia do CNPJ no histórico (classes.md)
    @Mock
    private DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;

    // RS-04: o contador de verdade, com o mesmo relógio, para a senha atual contar falha como o login
    @Spy
    private TentativaLoginService tentativaLoginService = new TentativaLoginService(relogio);

    @InjectMocks
    private UsuarioService service;

    private static CadastroUsuarioRequest cadastro(String email, LocalDate dataNascimento) {
        return new CadastroUsuarioRequest("Maria Souza", email, "Tsugira#2026a", dataNascimento, true, null);
    }

    private Usuario gravado() {
        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).saveAndFlush(captor.capture());
        return captor.getValue();
    }

    @Test
    @DisplayName("RF-01 / CA-1: cadastro válido cria a conta CIDADAO ativa e responde sem senha nem data de nascimento")
    void cadastrarCidadao_deveCriarCidadaoAtivo_quandoDadosValidos() {
        when(usuarioRepository.existsByEmail("maria@exemplo.com")).thenReturn(false);
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        UsuarioResumoResponse resposta = service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(1990, 5, 10)));

        Usuario usuario = gravado();
        assertThat(usuario.getPerfil()).isEqualTo(Perfil.CIDADAO);
        assertThat(usuario.isAtivo()).isTrue();
        assertThat(usuario.getNome()).isEqualTo("Maria Souza");
        assertThat(usuario.getDataNascimento()).isEqualTo(LocalDate.of(1990, 5, 10));
        assertThat(resposta.perfil()).isEqualTo(Perfil.CIDADAO);
        assertThat(resposta.email()).isEqualTo("maria@exemplo.com");
        assertThat(resposta.ativo()).isTrue();
    }

    @Test
    @DisplayName("RS-12: o perfil vindo no pedido nunca é lido; o cadastro público grava CIDADAO")
    void cadastrarCidadao_deveGravarCidadao_mesmoComPerfilNoPedido() {
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.cadastrarCidadao(new CadastroUsuarioRequest("Maria Souza", "maria@exemplo.com", "Tsugira#2026a",
                LocalDate.of(1990, 5, 10), true, "ADMIN"));

        assertThat(gravado().getPerfil()).isEqualTo(Perfil.CIDADAO);
    }

    @Test
    @DisplayName("RS-01: cadastro grava a senha como hash BCrypt")
    void cadastrarCidadao_deveGravarHashBcrypt_quandoCriaConta() {
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(1990, 5, 10)));

        String hash = gravado().getSenha();
        assertThat(hash).isNotEqualTo("Tsugira#2026a");
        assertThat(hash).matches("^\\$2[aby]\\$\\d{2}\\$.{53}$");
        assertThat(Integer.parseInt(hash.substring(4, 6))).isGreaterThanOrEqualTo(10);
        assertThat(new BCryptPasswordEncoder().matches("Tsugira#2026a", hash)).isTrue();
    }

    @Test
    @DisplayName("RS-31: o cadastro grava a data de criação da conta (relógio fixo)")
    void cadastrarCidadao_deveGravarCriadoEm_comRelogioDoServidor() {
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(1990, 5, 10)));

        assertThat(gravado().getCriadoEm()).isEqualTo(AGORA);
    }

    @Test
    @DisplayName("RS-16: o e-mail é gravado e comparado sem espaços nas pontas e em minúsculas")
    void cadastrarCidadao_deveNormalizarEmail_antesDeConferirEGravar() {
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.cadastrarCidadao(cadastro("  Maria@Exemplo.COM ", LocalDate.of(1990, 5, 10)));

        verify(usuarioRepository).existsByEmail("maria@exemplo.com");
        assertThat(gravado().getEmail()).isEqualTo("maria@exemplo.com");
    }

    @Test
    @DisplayName("RF-01 / CA-2: e-mail já cadastrado lança ConflitoException e nada é gravado")
    void cadastrarCidadao_deveLancarConflito_quandoEmailJaCadastrado() {
        when(usuarioRepository.existsByEmail("maria@exemplo.com")).thenReturn(true);

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(1990, 5, 10))));

        assertThat(erro.getMessage()).isEqualTo("Este e-mail já está cadastrado.");
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RS-23: violação de unicidade vira conflito, não erro interno")
    void cadastrarCidadao_deveLancarConflito_quandoBancoRecusaEmailRepetido() {
        when(usuarioRepository.existsByEmail("maria@exemplo.com")).thenReturn(false);
        when(usuarioRepository.saveAndFlush(any(Usuario.class)))
                .thenThrow(new DataIntegrityViolationException("Duplicate entry for key 'uk_usuario_email'"));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(1990, 5, 10))));

        assertThat(erro.getMessage()).isEqualTo("Este e-mail já está cadastrado.");
    }

    @Test
    @DisplayName("RF-02 / CA-1, RS-34: aceita quem completa 18 anos hoje")
    void cadastrarCidadao_deveAceitar_quandoCompleta18AnosHoje() {
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(2008, 12, 1)));

        assertThat(gravado().getDataNascimento()).isEqualTo(LocalDate.of(2008, 12, 1));
    }

    @Test
    @DisplayName("RF-02 / CA-2, RS-34: recusa quem completa 18 anos amanhã, no campo dataNascimento, e nada é gravado")
    void cadastrarCidadao_deveRecusar_quandoCompleta18AnosAmanha() {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(2008, 12, 2))));

        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE);
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-02 / CA-4, RS-34: recusa data de nascimento futura e nada é gravado")
    void cadastrarCidadao_deveRecusar_quandoDataFutura() {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(2027, 1, 1))));

        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-02 / CA-7, RS-34: recusa quem completa 121 anos hoje, no campo dataNascimento, e nada é gravado")
    void cadastrarCidadao_deveRecusar_quandoCompleta121AnosHoje() {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(1905, 12, 1))));

        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE_MAXIMA);
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-02 / CA-7, RS-34: recusa data absurda (1202-08-20) com a mensagem da idade máxima e nada é gravado")
    void cadastrarCidadao_deveRecusar_quandoDataAbsurda() {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(1202, 8, 20))));

        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE_MAXIMA);
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-02 / CA-7, RS-34: aceita quem tem 120 anos e completa 121 amanhã")
    void cadastrarCidadao_deveAceitar_quandoTem120Anos() {
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.cadastrarCidadao(cadastro("maria@exemplo.com", LocalDate.of(1905, 12, 2)));

        assertThat(gravado().getDataNascimento()).isEqualTo(LocalDate.of(1905, 12, 2));
    }

    @Test
    @DisplayName("RS-34: recusa data de nascimento ausente e nada é gravado")
    void criarUsuario_deveRecusar_quandoDataAusente() {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criarUsuario(cadastro("maria@exemplo.com", null), Perfil.CIDADAO));

        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-02 / CA-5, RS-34: no cadastro de organização, a idade é conferida antes do e-mail")
    void criarUsuario_deveConferirAIdadeAntesDoEmail_quandoOrganizacao() {
        // o e-mail existe; se fosse conferido primeiro, o erro seria o conflito (UC-02)
        lenient().when(usuarioRepository.existsByEmail("maria@exemplo.com")).thenReturn(true);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criarUsuario(cadastro("maria@exemplo.com", LocalDate.of(2008, 12, 2)), Perfil.ORGANIZACAO));

        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE);
        verify(usuarioRepository, never()).existsByEmail(any());
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-02 / CA-7, RS-34: a idade máxima é conferida antes do e-mail")
    void criarUsuario_deveConferirOs120AnosAntesDoEmail() {
        // o e-mail existe; se fosse conferido primeiro, o erro seria o conflito, e a recusa diria que a conta existe (RR-2)
        lenient().when(usuarioRepository.existsByEmail("maria@exemplo.com")).thenReturn(true);

        for (Perfil perfil : List.of(Perfil.CIDADAO, Perfil.ORGANIZACAO)) {
            CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                    () -> service.criarUsuario(cadastro("maria@exemplo.com", LocalDate.of(1905, 12, 1)), perfil));

            assertThat(erro.getCampo()).isEqualTo("dataNascimento");
            assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE_MAXIMA);
        }
        verify(usuarioRepository, never()).existsByEmail(any());
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    // ---------- Fase 7: datas extremas e 29/02 (RF-02 / CA-8 e CA-9, RS-34, F7-1, F7-23, FV-8) ----------

    /** Leva o relógio ao dia, às 10:00 de Brasília; volta e avança, como o relógio de verdade não faria. */
    private void relogioEm(LocalDate dia) {
        relogio.avancar(Duration.between(relogio.instant(), dia.atTime(10, 0).atZone(RelogioAjustavel.FUSO).toInstant()));
    }

    static Stream<Arguments> datasExtremas() {
        return Stream.of(Perfil.CIDADAO, Perfil.ORGANIZACAO).flatMap(perfil -> Stream.of(
                Arguments.of(perfil, LocalDate.MAX, MENSAGEM_IDADE),
                Arguments.of(perfil, LocalDate.MIN, MENSAGEM_IDADE_MAXIMA),
                Arguments.of(perfil, LocalDate.of(999, 12, 31), MENSAGEM_IDADE_MAXIMA)));
    }

    @ParameterizedTest(name = "{0}, nascimento {1}")
    @MethodSource("datasExtremas")
    @DisplayName("RF-02 / CA-8, RS-34: data de nascimento extrema é recusada sem conta de anos sobre ela")
    void criarUsuario_deveRecusarNoCampo_quandoDataExtrema(Perfil perfil, LocalDate nascimento, String mensagem) {
        // o e-mail existe: a recusa da idade vem antes e não diz se a conta existe (RR-2)
        lenient().when(usuarioRepository.existsByEmail("maria@exemplo.com")).thenReturn(true);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criarUsuario(cadastro("maria@exemplo.com", nascimento), perfil));

        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(mensagem);
        verify(usuarioRepository, never()).existsByEmail(any());
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    static Stream<Arguments> vesperasDos18Anos() {
        return Stream.of(
                Arguments.of(LocalDate.of(2008, 2, 29), LocalDate.of(2026, 2, 28)),
                Arguments.of(LocalDate.of(2012, 2, 29), LocalDate.of(2030, 2, 28)));
    }

    static Stream<Arguments> diasDos18Anos() {
        return Stream.of(
                Arguments.of(LocalDate.of(2008, 2, 29), LocalDate.of(2026, 3, 1)),
                Arguments.of(LocalDate.of(2012, 2, 29), LocalDate.of(2030, 3, 1)));
    }

    @ParameterizedTest(name = "nascimento {0}, recusado em {1}")
    @MethodSource("vesperasDos18Anos")
    @DisplayName("RF-02 / CA-9, RS-34: quem nasceu em 29/02 completa 18 anos em 1º/03 (em 28/02 ainda é recusado)")
    void criarUsuario_deveRecusarEm28DeFevereiro_quandoNasceuEm29(LocalDate nascimento, LocalDate hoje) {
        relogioEm(hoje);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criarUsuario(cadastro("maria@exemplo.com", nascimento), Perfil.CIDADAO));

        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE);
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @ParameterizedTest(name = "nascimento {0}, aceito em {1}")
    @MethodSource("diasDos18Anos")
    @DisplayName("RF-02 / CA-9, RS-34: quem nasceu em 29/02 completa 18 anos em 1º/03 (aceito)")
    void criarUsuario_deveAceitarEm1DeMarco_quandoNasceuEm29(LocalDate nascimento, LocalDate hoje) {
        relogioEm(hoje);
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.criarUsuario(cadastro("maria@exemplo.com", nascimento), Perfil.CIDADAO);

        assertThat(gravado().getDataNascimento()).isEqualTo(nascimento);
    }

    @Test
    @DisplayName("RS-34: quem nasceu em 29/02 completa 121 anos em 1º/03 (FV-8)")
    void criarUsuario_deveCompletar121AnosEm1DeMarco_quandoNasceuEm29() {
        LocalDate nascimento = LocalDate.of(1908, 2, 29);
        relogioEm(LocalDate.of(2029, 3, 1));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criarUsuario(cadastro("maria@exemplo.com", nascimento), Perfil.CIDADAO));
        assertThat(erro.getCampo()).isEqualTo("dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE_MAXIMA);
        verify(usuarioRepository, never()).saveAndFlush(any());

        relogioEm(LocalDate.of(2029, 2, 28));
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.criarUsuario(cadastro("maria@exemplo.com", nascimento), Perfil.CIDADAO);

        assertThat(gravado().getDataNascimento()).isEqualTo(nascimento);
    }

    @Test
    @DisplayName("RF-01 / CA-21: o nome é gravado e devolvido sem os espaços do início e do fim")
    void criarUsuario_deveGravarNomeAparado_quandoNomeTemEspacosNasPontas() {
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        UsuarioResumoResponse resposta = service.cadastrarCidadao(new CadastroUsuarioRequest("  Maria Souza  ",
                "maria@exemplo.com", "Tsugira#2026a", LocalDate.of(1990, 5, 10), true, null));

        assertThat(gravado().getNome()).isEqualTo("Maria Souza");
        assertThat(resposta.nome()).isEqualTo("Maria Souza");
    }

    @Test
    @DisplayName("RF-01 / CA-21, RS-16: nome que, aparado, fica com 1 caractere lança CampoInvalidoException no campo nome, antes da idade, e nada é gravado")
    void criarUsuario_deveRecusarNome_quandoAparadoFicaComMenosDe2Caracteres() {
        // a data de menor de idade prova que a conferência do nome vem antes da de idade
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criarUsuario(new CadastroUsuarioRequest("  M  ", "maria@exemplo.com", "Tsugira#2026a",
                        LocalDate.of(2008, 12, 2), true, null), Perfil.CIDADAO));

        assertThat(erro.getCampo()).isEqualTo("nome");
        assertThat(erro.getMessage()).isEqualTo("O nome deve ter de 2 a 120 caracteres.");
        verify(usuarioRepository, never()).existsByEmail(any());
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-01 / CA-21: nome com espaço não separável (U+00A0) e espaço comum nas pontas é gravado aparado dos dois")
    void criarUsuario_deveGravarNomeAparado_quandoPontasTemEspacoNaoSeparavel() {
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        UsuarioResumoResponse resposta = service.cadastrarCidadao(new CadastroUsuarioRequest("\u00A0 Maria Souza\u00A0\u00A0 ",
                "maria@exemplo.com", "Tsugira#2026a", LocalDate.of(1990, 5, 10), true, null));

        assertThat(gravado().getNome()).isEqualTo("Maria Souza");
        assertThat(resposta.nome()).isEqualTo("Maria Souza");
    }

    @Test
    @DisplayName("RF-01 / CA-21, RS-16: nome só de espaços não separáveis (U+00A0) e espaços comuns, que passa no @NotBlank, lança CampoInvalidoException no campo nome e nada é gravado")
    void criarUsuario_deveRecusarNome_quandoSoTemEspacosNaoSeparaveis() {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criarUsuario(new CadastroUsuarioRequest("\u00A0 \u00A0\u00A0 ", "maria@exemplo.com", "Tsugira#2026a",
                        LocalDate.of(1990, 5, 10), true, null), Perfil.CIDADAO));

        assertThat(erro.getCampo()).isEqualTo("nome");
        assertThat(erro.getMessage()).isEqualTo("O nome deve ter de 2 a 120 caracteres.");
        verify(usuarioRepository, never()).existsByEmail(any());
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-01 / CA-21, RS-16: nome \"M\" entre espaços não separáveis (1 caractere depois de aparado do U+00A0) lança CampoInvalidoException no campo nome")
    void criarUsuario_deveRecusarNome_quandoAparadoDoEspacoNaoSeparavelFicaCom1Caractere() {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criarUsuario(new CadastroUsuarioRequest("\u00A0M\u00A0", "maria@exemplo.com", "Tsugira#2026a",
                        LocalDate.of(1990, 5, 10), true, null), Perfil.CIDADAO));

        assertThat(erro.getCampo()).isEqualTo("nome");
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-05 / CA-1: buscarEu devolve nome, e-mail, data de nascimento e perfil do usuário da sessão")
    void buscarEu_deveDevolverDadosDoUsuario_quandoExiste() {
        Usuario usuario = mock(Usuario.class);
        when(usuario.getId()).thenReturn(7L);
        when(usuario.getNome()).thenReturn("Maria Souza");
        when(usuario.getEmail()).thenReturn("maria@exemplo.com");
        when(usuario.getDataNascimento()).thenReturn(LocalDate.of(1990, 5, 10));
        when(usuario.getPerfil()).thenReturn(Perfil.CIDADAO);
        when(usuarioRepository.findById(7L)).thenReturn(Optional.of(usuario));

        UsuarioResponse resposta = service.buscarEu(7L);

        assertThat(resposta.id()).isEqualTo(7L);
        assertThat(resposta.nome()).isEqualTo("Maria Souza");
        assertThat(resposta.email()).isEqualTo("maria@exemplo.com");
        assertThat(resposta.dataNascimento()).isEqualTo(LocalDate.of(1990, 5, 10));
        assertThat(resposta.perfil()).isEqualTo(Perfil.CIDADAO);
    }

    @Test
    @DisplayName("RF-08 / CA-14: aparar corta espaços e U+00A0 das pontas em tempo linear")
    void aparar_deveCortarSoAsPontasEmTempoLinear() {
        assertThat(UsuarioService.aparar("  \tTudo  certo conferido  \n")).isEqualTo("Tudo  certo conferido");

        // 100 000 espaços no meio: um corte com retrocesso quadrático passaria de 1 s
        String meio = " ".repeat(100_000);
        String aparado = assertTimeoutPreemptively(Duration.ofSeconds(1), () -> UsuarioService.aparar("  x" + meio + "x  "));
        assertThat(aparado).isEqualTo("x" + meio + "x");
    }

    // ---------- fatia 6: montagem (dados fictícios) ----------

    private static final Long ID_DA_MARIA = 7L;
    private static final Long ID_DO_ADMIN = 1L;
    private static final String SENHA = "Tsugira#2026a";
    private static final String NOVA_SENHA = "Travessia#2027";
    private static final String MENSAGEM_SENHA_ATUAL = "Senha atual incorreta.";
    private static final String MENSAGEM_SEM_MOTIVO = "Informe o motivo.";
    private static final String MENSAGEM_TAMANHO_MOTIVO = "O motivo deve ter de 10 a 500 caracteres.";
    private static final String MOTIVO = "Conta usada para divulgar golpe de emprego.";

    private Usuario conta(Long id, Perfil perfil, boolean ativo) {
        Usuario usuario = new Usuario();
        ReflectionTestUtils.setField(usuario, "id", id);
        usuario.setNome("Maria Souza");
        usuario.setEmail("maria" + id + "@exemplo.com");
        usuario.setSenha(new BCryptPasswordEncoder(4).encode(SENHA));
        usuario.setDataNascimento(LocalDate.of(1990, 5, 10));
        usuario.setPerfil(perfil);
        usuario.setAtivo(ativo);
        return usuario;
    }

    private Usuario contaGravada(Long id, Perfil perfil) {
        Usuario usuario = conta(id, perfil, true);
        when(usuarioRepository.findById(id)).thenReturn(Optional.of(usuario));
        return usuario;
    }

    private Usuario salvo() {
        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(captor.capture());
        return captor.getValue();
    }

    private static Object campo(Object objeto, String nome) {
        return ReflectionTestUtils.getField(objeto, nome);
    }

    // ---------- atualizarEu (UC-06) ----------

    @Test
    @DisplayName("RF-05 / CA-2, CA-5: atualizarEu grava só o nome e devolve os dados, com e-mail, data e perfil iguais")
    void atualizarEu_deveGravarSoONome() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        UsuarioResponse resposta = service.atualizarEu(new UsuarioRequest("Maria Souza Lima"), ID_DA_MARIA);

        Usuario gravada = salvo();
        assertThat(gravada.getNome()).isEqualTo("Maria Souza Lima");
        assertThat(gravada.getEmail()).isEqualTo("maria7@exemplo.com");
        assertThat(gravada.getDataNascimento()).isEqualTo(LocalDate.of(1990, 5, 10));
        assertThat(gravada.getPerfil()).isEqualTo(Perfil.CIDADAO);
        assertThat(resposta.nome()).isEqualTo("Maria Souza Lima");
        assertThat(resposta.email()).isEqualTo("maria7@exemplo.com");
    }

    @Test
    @DisplayName("RF-05 / CA-2: atualizarEu grava o nome aparado")
    void atualizarEu_deveGravarONomeAparado() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        UsuarioResponse resposta = service.atualizarEu(new UsuarioRequest("  Maria Souza Lima  "), ID_DA_MARIA);

        assertThat(salvo().getNome()).isEqualTo("Maria Souza Lima");
        assertThat(resposta.nome()).isEqualTo("Maria Souza Lima");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {" a", "  M  ", "   "})
    @DisplayName("RS-16, RF-05 / CA-2: atualizarEu com nome que, aparado, fica com menos de 2 caracteres lança CampoInvalidoException em nome e nada grava")
    void atualizarEu_deveRecusarNomeAparadoCurto(String nome) {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizarEu(new UsuarioRequest(nome), ID_DA_MARIA));

        assertThat(erro.getCampo()).isEqualTo("nome");
        assertThat(erro.getMessage()).isEqualTo("O nome deve ter de 2 a 120 caracteres.");
        verify(usuarioRepository, never()).save(any());
    }

    // ---------- alterarSenha (UC-07) ----------

    @Test
    @DisplayName("RF-05 / CA-3, RS-01: a troca grava a nova senha em BCrypt, e a antiga deixa de conferir")
    void alterarSenha_deveGravarANovaSenhaEmBCrypt() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);

        service.alterarSenha(new SenhaRequest(SENHA, NOVA_SENHA), ID_DA_MARIA);

        String hash = salvo().getSenha();
        assertThat(hash).isNotEqualTo(NOVA_SENHA).startsWith("$2");
        assertThat(new BCryptPasswordEncoder().matches(NOVA_SENHA, hash)).isTrue();
        assertThat(new BCryptPasswordEncoder().matches(SENHA, hash)).isFalse();
    }

    @Test
    @DisplayName("RS-40: a troca e a redefinição gravam o instante truncado para o segundo")
    void alterarSenha_deveGravarSenhaAlteradaEmTruncadoParaOSegundo() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        relogio.avancar(Duration.ofMillis(1_750));

        service.alterarSenha(new SenhaRequest(SENHA, NOVA_SENHA), ID_DA_MARIA);

        assertThat(campo(salvo(), "senhaAlteradaEm")).isEqualTo(AGORA.plusSeconds(1));
    }

    @Test
    @DisplayName("RF-05 / CA-10, RS-47: nova senha igual à atual é gravada do mesmo jeito")
    void alterarSenha_deveGravar_quandoNovaIgualAAtual() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);

        service.alterarSenha(new SenhaRequest(SENHA, SENHA), ID_DA_MARIA);

        assertThat(new BCryptPasswordEncoder().matches(SENHA, salvo().getSenha())).isTrue();
    }

    @Test
    @DisplayName("RF-05 / CA-4, RS-32: senha atual errada lança CampoInvalidoException em senhaAtual, conta a falha e nada grava")
    void alterarSenha_deveRecusar_quandoSenhaAtualErrada() {
        Usuario maria = contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        String hashAntes = maria.getSenha();

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.alterarSenha(new SenhaRequest("Errada#2026x", NOVA_SENHA), ID_DA_MARIA));

        assertThat(erro.getCampo()).isEqualTo("senhaAtual");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_SENHA_ATUAL);
        assertThat(maria.getSenha()).isEqualTo(hashAntes);
        assertThat(campo(maria, "senhaAlteradaEm")).isNull();
        verify(usuarioRepository, never()).save(any());
        verify(tentativaLoginService).tentar(eq("maria7@exemplo.com"), any());
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Tsugirá#2026a", "Tsugira #2026a", "Aa1!bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"})
    @DisplayName("RS-32: senha atual com caractere fora do conjunto é tratada como incorreta")
    void senhaAtualForaDoConjunto_deveSerTratadaComoIncorreta_naTrocaENaExclusao(String senhaAtual) {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);

        CampoInvalidoException naTroca = assertThrows(CampoInvalidoException.class,
                () -> service.alterarSenha(new SenhaRequest(senhaAtual, NOVA_SENHA), ID_DA_MARIA));
        CampoInvalidoException naExclusao = assertThrows(CampoInvalidoException.class,
                () -> service.excluirConta(new ExclusaoContaRequest(senhaAtual), ID_DA_MARIA));

        assertThat(List.of(naTroca, naExclusao)).extracting(CampoInvalidoException::getCampo).containsOnly("senhaAtual");
        assertThat(List.of(naTroca, naExclusao)).extracting(Throwable::getMessage).containsOnly(MENSAGEM_SENHA_ATUAL);
        // ADR-022: a recusa vem antes do BCrypt
        verify(passwordEncoder, never()).matches(anyString(), anyString());
        verify(tentativaLoginService, times(2)).tentar(eq("maria7@exemplo.com"), any());
        verify(usuarioRepository, never()).save(any());
        verify(usuarioRepository, never()).delete(any());
    }

    @Test
    @DisplayName("RS-04: cinco senhas atuais erradas bloqueiam a sexta tentativa, mesmo com a senha certa")
    void alterarSenha_deveBloquear_depoisDeCincoFalhas() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        for (int i = 0; i < 5; i++) {
            assertThrows(CampoInvalidoException.class,
                    () -> service.alterarSenha(new SenhaRequest("Errada#2026x", NOVA_SENHA), ID_DA_MARIA));
        }

        assertThrows(MuitasTentativasException.class,
                () -> service.alterarSenha(new SenhaRequest(SENHA, NOVA_SENHA), ID_DA_MARIA));
        assertThrows(MuitasTentativasException.class,
                () -> service.excluirConta(new ExclusaoContaRequest(SENHA), ID_DA_MARIA));

        verify(usuarioRepository, never()).save(any());
        verify(usuarioRepository, never()).delete(any());
    }

    // ---------- excluirConta (UC-08) ----------

    @Test
    @DisplayName("RF-27 / CA-1, CA-3, RS-32, RS-37: a exclusão do CIDADAO apaga as inscrições, o pedido de redefinição e a conta, nessa ordem")
    void excluirConta_deveApagarInscricoesRedefinicaoEConta_quandoCidadao() {
        Usuario maria = contaGravada(ID_DA_MARIA, Perfil.CIDADAO);

        service.excluirConta(new ExclusaoContaRequest(SENHA), ID_DA_MARIA);

        InOrder ordem = inOrder(inscricaoRepository, redefinicaoSenhaRepository, usuarioRepository);
        ordem.verify(inscricaoRepository).deleteByUsuarioId(ID_DA_MARIA);
        ordem.verify(redefinicaoSenhaRepository).deleteByUsuarioId(ID_DA_MARIA);
        ordem.verify(usuarioRepository).delete(maria);
        verifyNoInteractions(oportunidadeService, organizacaoRepository);
    }

    @Test
    @DisplayName("RF-27 / CA-11: a exclusão da organização chama removerDaOrganizacao")
    void excluirConta_deveChamarRemoverDaOrganizacao_quandoOrganizacao() {
        Usuario responsavel = contaGravada(ID_DA_MARIA, Perfil.ORGANIZACAO);
        Organizacao organizacao = new Organizacao();
        ReflectionTestUtils.setField(organizacao, "id", 30L);
        organizacao.setUsuario(responsavel);
        when(organizacaoRepository.findByUsuarioId(ID_DA_MARIA)).thenReturn(Optional.of(organizacao));

        service.excluirConta(new ExclusaoContaRequest(SENHA), ID_DA_MARIA);

        InOrder ordem = inOrder(oportunidadeService, organizacaoRepository, redefinicaoSenhaRepository, usuarioRepository);
        ordem.verify(oportunidadeService).removerDaOrganizacao(30L, ID_DA_MARIA);
        ordem.verify(organizacaoRepository).save(organizacao);
        ordem.verify(redefinicaoSenhaRepository).deleteByUsuarioId(ID_DA_MARIA);
        ordem.verify(usuarioRepository).delete(responsavel);
        // ADR-014: a organização fica, sem responsável
        assertThat(organizacao.getUsuario()).isNull();
    }

    @Test
    @DisplayName("RF-27 / CA-11, RS-50: oportunidade alterada no meio: o conflito sobe e a conta não é apagada")
    void excluirConta_devePropagarConflito_quandoUmaOportunidadeMudou() {
        Usuario responsavel = contaGravada(ID_DA_MARIA, Perfil.ORGANIZACAO);
        Organizacao organizacao = new Organizacao();
        ReflectionTestUtils.setField(organizacao, "id", 30L);
        organizacao.setUsuario(responsavel);
        when(organizacaoRepository.findByUsuarioId(ID_DA_MARIA)).thenReturn(Optional.of(organizacao));
        doThrow(new ConflitoException("Os dados da oportunidade mudaram. Confira de novo."))
                .when(oportunidadeService).removerDaOrganizacao(30L, ID_DA_MARIA);

        assertThrows(ConflitoException.class, () -> service.excluirConta(new ExclusaoContaRequest(SENHA), ID_DA_MARIA));

        verify(usuarioRepository, never()).delete(any());
        verify(redefinicaoSenhaRepository, never()).deleteByUsuarioId(anyLong());
        verify(organizacaoRepository, never()).save(any());
    }

    private Organizacao organizacaoDe(Usuario responsavel) {
        Organizacao organizacao = new Organizacao();
        ReflectionTestUtils.setField(organizacao, "id", 30L);
        organizacao.setUsuario(responsavel);
        when(organizacaoRepository.findByUsuarioId(ID_DA_MARIA)).thenReturn(Optional.of(organizacao));
        return organizacao;
    }

    @Test
    @DisplayName("RF-27 / CA-6: a exclusão da organização grava contaExcluidaEm com o relógio do servidor ao tirar o responsável")
    void excluirConta_deveGravarContaExcluidaEm_quandoOrganizacao() {
        Organizacao organizacao = organizacaoDe(contaGravada(ID_DA_MARIA, Perfil.ORGANIZACAO));
        List<Object[]> noSave = new java.util.ArrayList<>();
        when(organizacaoRepository.save(organizacao)).thenAnswer(invocacao -> {
            noSave.add(new Object[] {organizacao.getUsuario(), campo(organizacao, "contaExcluidaEm")});
            return organizacao;
        });

        service.excluirConta(new ExclusaoContaRequest(SENHA), ID_DA_MARIA);

        // os dois mudam juntos, antes do save: responsável nulo e a data do relógio do servidor (RS-34)
        assertThat(noSave).hasSize(1);
        assertThat(noSave.get(0)[0]).isNull();
        assertThat(noSave.get(0)[1]).isEqualTo(AGORA);
    }

    @Test
    @DisplayName("RF-27 / CA-11: com o 409 de removerDaOrganizacao, a organização não é gravada e contaExcluidaEm continua nulo")
    void excluirConta_naoDeveGravarContaExcluidaEm_quandoConflito() {
        Organizacao organizacao = organizacaoDe(contaGravada(ID_DA_MARIA, Perfil.ORGANIZACAO));
        doThrow(new ConflitoException("Os dados da oportunidade mudaram. Confira de novo."))
                .when(oportunidadeService).removerDaOrganizacao(30L, ID_DA_MARIA);

        assertThrows(ConflitoException.class, () -> service.excluirConta(new ExclusaoContaRequest(SENHA), ID_DA_MARIA));

        verify(organizacaoRepository, never()).save(any());
        assertThat(campo(organizacao, "contaExcluidaEm")).isNull();
    }

    private static DecisaoOrganizacao decisaoComCnpj(Organizacao organizacao, LocalDateTime decididoEm) {
        DecisaoOrganizacao decisao = new DecisaoOrganizacao();
        decisao.setOrganizacao(organizacao);
        decisao.setDecisao(StatusOrganizacao.APROVADA);
        decisao.setDecididoEm(decididoEm);
        decisao.setCnpj("11222333000181");
        decisao.setConferencias(new HashSet<>(Set.of(ConferenciaAprovacao.CNPJ_CONFERIDO)));
        return decisao;
    }

    @Test
    @DisplayName("RS-52, RS-32: a exclusão da conta apaga o CNPJ da organização e a cópia de todas as decisões")
    void excluirConta_deveApagarCnpjDaOrganizacaoEDasDecisoes_quandoOrganizacao() {
        Organizacao organizacao = organizacaoDe(contaGravada(ID_DA_MARIA, Perfil.ORGANIZACAO));
        organizacao.setCnpj("11222333000181");
        LocalDateTime primeira = LocalDateTime.of(2026, 10, 2, 9, 0);
        LocalDateTime segunda = LocalDateTime.of(2026, 11, 5, 14, 30);
        DecisaoOrganizacao maisRecente = decisaoComCnpj(organizacao, segunda);
        DecisaoOrganizacao maisAntiga = decisaoComCnpj(organizacao, primeira);
        when(decisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(30L))
                .thenReturn(List.of(maisRecente, maisAntiga));

        service.excluirConta(new ExclusaoContaRequest(SENHA), ID_DA_MARIA);

        assertThat(organizacao.getCnpj()).isNull();
        assertThat(maisRecente.getCnpj()).isNull();
        assertThat(maisAntiga.getCnpj()).isNull();
        // o histórico fica: a conferência e a data de cada decisão, sem o número
        assertThat(maisRecente.getConferencias()).containsExactly(ConferenciaAprovacao.CNPJ_CONFERIDO);
        assertThat(maisAntiga.getConferencias()).containsExactly(ConferenciaAprovacao.CNPJ_CONFERIDO);
        assertThat(maisRecente.getDecididoEm()).isEqualTo(segunda);
        assertThat(maisAntiga.getDecididoEm()).isEqualTo(primeira);
    }

    @Test
    @DisplayName("RF-27 / CA-4: senha atual errada na exclusão lança CampoInvalidoException e nada é apagado")
    void excluirConta_deveRecusar_quandoSenhaAtualErrada() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.excluirConta(new ExclusaoContaRequest("Errada#2026x"), ID_DA_MARIA));

        assertThat(erro.getCampo()).isEqualTo("senhaAtual");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_SENHA_ATUAL);
        verifyNoInteractions(inscricaoRepository, redefinicaoSenhaRepository, oportunidadeService);
        verify(usuarioRepository, never()).delete(any());
    }

    // ---------- listar (UC-31; publicação de teste: filtros e busca no corpo) ----------

    private static final String MENSAGEM_BUSCA = "A busca deve ter de 2 a 254 caracteres.";

    private void listarDevolve(Usuario... usuarios) {
        when(usuarioRepository.listarComFiltros(any(), any(), any(), any(org.springframework.data.domain.Pageable.class)))
                .thenAnswer(invocacao -> new PageImpl<>(List.of(usuarios), invocacao.getArgument(3), usuarios.length));
    }

    @Test
    @DisplayName("RF-25 / CA-1, RS-26: a lista de usuários descarta o sort do cliente, ordena por id e devolve o resumo, sem senha nem data de nascimento")
    void listar_deveDescartarOSortEDevolverOResumo() {
        Usuario maria = conta(ID_DA_MARIA, Perfil.CIDADAO, true);
        when(usuarioRepository.listarComFiltros(any(), any(), any(), any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(maria), PageRequest.of(1, 10), 11));

        Page<UsuarioResumoResponse> pagina = service.listar(new BuscaUsuariosRequest(null, null, null),
                PageRequest.of(1, 10, Sort.by(Sort.Direction.DESC, "senha")));

        verify(usuarioRepository).listarComFiltros(true, null, null, PageRequest.of(1, 10, Sort.by(Sort.Direction.ASC, "id")));
        assertThat(pagina.getContent()).containsExactly(new UsuarioResumoResponse(ID_DA_MARIA, "Maria Souza", "maria7@exemplo.com",
                Perfil.CIDADAO, true));
        assertThat(pagina.getTotalElements()).isEqualTo(11);
    }

    static Stream<Arguments> situacoes() {
        return Stream.of(
                Arguments.of(null, true),
                Arguments.of("ATIVAS", true),
                Arguments.of("DESATIVADAS", false),
                Arguments.of("TODAS", null));
    }

    @ParameterizedTest(name = "situacao {0} -> ativo {1}")
    @MethodSource("situacoes")
    @DisplayName("RF-25 / CA-11, RS-16: sem situação, só as ativas; DESATIVADAS vira ativo falso e TODAS, sem filtro")
    void listar_deveConverterASituacao(String situacao, Boolean ativo) {
        listarDevolve();

        service.listar(new BuscaUsuariosRequest(situacao, null, null), PageRequest.of(0, 20));

        verify(usuarioRepository).listarComFiltros(ativo, null, null, PageRequest.of(0, 20, Sort.by("id")));
    }

    @ParameterizedTest(name = "{0}")
    @org.junit.jupiter.params.provider.EnumSource(Perfil.class)
    @DisplayName("RF-25 / CA-11, RS-16: o perfil do pedido vira o valor de Perfil")
    void listar_deveConverterOPerfil(Perfil perfil) {
        listarDevolve();

        service.listar(new BuscaUsuariosRequest("TODAS", perfil.name(), null), PageRequest.of(0, 20));

        verify(usuarioRepository).listarComFiltros(null, perfil, null, PageRequest.of(0, 20, Sort.by("id")));
    }

    static Stream<Arguments> buscasAceitas() {
        return Stream.of(
                Arguments.of("SOUZA", "souza"),
                Arguments.of("  lima  ", "lima"),
                Arguments.of("\u00A0Ma\u00A0", "ma"),
                Arguments.of("Ma", "ma"),
                Arguments.of("Maria@Exemplo.com", "maria@exemplo.com"),
                Arguments.of(null, null),
                Arguments.of("", null),
                Arguments.of("     ", null));
    }

    @ParameterizedTest(name = "busca \"{0}\" -> {1}")
    @MethodSource("buscasAceitas")
    @DisplayName("RF-25 / CA-13, RS-16: a busca é aparada e passada a minúsculas; vazia ou só de espaços vale como sem busca")
    void listar_deveApararEPassarAMinusculas(String busca, String esperada) {
        listarDevolve();

        service.listar(new BuscaUsuariosRequest(null, null, busca), PageRequest.of(0, 20));

        verify(usuarioRepository).listarComFiltros(true, null, esperada, PageRequest.of(0, 20, Sort.by("id")));
    }

    @ParameterizedTest(name = "busca \"{0}\"")
    @ValueSource(strings = {"M", " M ", "\u00A0x\u00A0"})
    @DisplayName("RF-25 / CA-14, RS-16: busca com 1 caractere depois de aparada lança CampoInvalidoException em busca e não consulta")
    void listar_deveRecusarBuscaDeUmCaractere(String busca) {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.listar(new BuscaUsuariosRequest(null, null, busca), PageRequest.of(0, 20)));

        assertThat(erro.getCampo()).isEqualTo("busca");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_BUSCA).doesNotContain(busca.trim());
        verifyNoInteractions(usuarioRepository);
    }

    // ---------- alterarSituacao: conta ADMIN antiga (RS-55, PT-8; RF-25 / CA-18) ----------

    private static final String MENSAGEM_ADMIN_ANTIGO = "Só a conta do ADMIN_EMAIL atual pode ser ADMIN ativa. Para reativar esta conta, "
            + "troque o ADMIN_EMAIL e reinicie o sistema.";

    /**
     * O UsuarioService com o valor de ADMIN_EMAIL (classes.md: "o service passa a receber o valor de ADMIN_EMAIL do
     * ambiente"). O contrato não fixa a posição do parâmetro: cada dependência entra pelo tipo, e o texto é o e-mail.
     */
    private UsuarioService serviceComAdminEmail(String adminEmail) {
        java.lang.reflect.Constructor<?> construtor = java.util.Arrays.stream(UsuarioService.class.getConstructors())
                .max(java.util.Comparator.comparingInt(java.lang.reflect.Constructor::getParameterCount)).orElseThrow();
        List<Object> dependencias = List.of(usuarioRepository, passwordEncoder, relogio, organizacaoRepository, oportunidadeService,
                inscricaoRepository, redefinicaoSenhaRepository, decisaoUsuarioRepository, decisaoOrganizacaoRepository,
                tentativaLoginService);
        Object[] argumentos = java.util.Arrays.stream(construtor.getParameterTypes())
                .map(tipo -> tipo == String.class ? adminEmail : dependencias.stream().filter(tipo::isInstance).findFirst()
                        .orElseThrow(() -> new IllegalStateException("dependência sem dublê no teste: " + tipo.getSimpleName())))
                .toArray();
        try {
            return (UsuarioService) construtor.newInstance(argumentos);
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException(e);
        }
    }

    private Usuario adminDesativado(Long id, String email) {
        Usuario admin = conta(id, Perfil.ADMIN, false);
        admin.setEmail(email);
        admin.setDataNascimento(null);
        when(usuarioRepository.findById(id)).thenReturn(Optional.of(admin));
        return admin;
    }

    @ParameterizedTest(name = "ADMIN_EMAIL \"{0}\"")
    @ValueSource(strings = {"admin@exemplo.org", "", "   "})
    @DisplayName("RS-55: reativar pela tela uma conta ADMIN que não é a do ADMIN_EMAIL atual responde 409 e não grava nada")
    void alterarSituacao_deveRecusarReativarAdminAntigo(String adminEmail) {
        Usuario antiga = adminDesativado(9L, "gate.admin@exemplo.com");

        ConflitoException erro = assertThrows(ConflitoException.class, () -> serviceComAdminEmail(adminEmail)
                .alterarSituacao(9L, new SituacaoUsuarioRequest(true, null), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_ADMIN_ANTIGO).doesNotContain("@");
        assertThat(antiga.isAtivo()).isFalse();
        verify(usuarioRepository, never()).save(any());
        verifyNoInteractions(decisaoUsuarioRepository);
    }

    @Test
    @DisplayName("RS-55, RF-25 / CA-18: a conta ADMIN do ADMIN_EMAIL atual, comparada depois de normalizar, é reativada")
    void alterarSituacao_deveReativarAdminDoAdminEmailAtual() {
        Usuario atual = adminDesativado(9L, "gate.admin@exemplo.com");
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        UsuarioResumoResponse resposta = serviceComAdminEmail(" Gate.Admin@Exemplo.com ")
                .alterarSituacao(9L, new SituacaoUsuarioRequest(true, null), ID_DO_ADMIN);

        assertThat(resposta.ativo()).isTrue();
        assertThat(atual.isAtivo()).isTrue();
        assertThat(campo(registroGravado(), "acao")).isEqualTo(AcaoUsuario.REATIVAR);
    }

    @Test
    @DisplayName("RS-55: a regra da conta ADMIN antiga não alcança outros perfis nem a ADMIN já ativa")
    void alterarSituacao_naoDeveRecusar_quandoNaoEAdminDesativada() {
        Usuario cidada = conta(ID_DA_MARIA, Perfil.CIDADAO, false);
        when(usuarioRepository.findById(ID_DA_MARIA)).thenReturn(Optional.of(cidada));
        Usuario adminAtiva = conta(9L, Perfil.ADMIN, true);
        when(usuarioRepository.findById(9L)).thenReturn(Optional.of(adminAtiva));
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
        UsuarioService comAdminEmail = serviceComAdminEmail("admin@exemplo.org");

        assertThat(comAdminEmail.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(true, null), ID_DO_ADMIN).ativo()).isTrue();
        // a ADMIN já ativa cai em "nada muda" (200), antes da regra nova
        assertThat(comAdminEmail.alterarSituacao(9L, new SituacaoUsuarioRequest(true, null), ID_DO_ADMIN).ativo()).isTrue();
        verify(usuarioRepository, times(1)).save(any(Usuario.class));
    }

    // ---------- alterarSituacao (UC-32, RS-51) ----------

    private DecisaoUsuario registroGravado() {
        ArgumentCaptor<DecisaoUsuario> captor = ArgumentCaptor.forClass(DecisaoUsuario.class);
        verify(decisaoUsuarioRepository).save(captor.capture());
        return captor.getValue();
    }

    @Test
    @DisplayName("RF-25 / CA-2, CA-8, RS-51: desativar grava a conta inativa e um registro DESATIVAR com o alvo, o ADMIN, a data e o motivo")
    void alterarSituacao_deveDesativarERegistrar() {
        Usuario maria = contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
        String motivo = "  " + MOTIVO + "  ";

        UsuarioResumoResponse resposta = service.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(false, motivo), ID_DO_ADMIN);

        assertThat(maria.isAtivo()).isFalse();
        assertThat(resposta.ativo()).isFalse();
        InOrder ordem = inOrder(usuarioRepository, decisaoUsuarioRepository);
        ordem.verify(usuarioRepository).save(maria);
        ordem.verify(decisaoUsuarioRepository).save(any(DecisaoUsuario.class));
        DecisaoUsuario registro = registroGravado();
        assertThat(campo(registro, "usuarioId")).isEqualTo(ID_DA_MARIA);
        assertThat(campo(registro, "acao")).isEqualTo(AcaoUsuario.DESATIVAR);
        assertThat(campo(registro, "autorId")).isEqualTo(ID_DO_ADMIN);
        assertThat(campo(registro, "decididoEm")).isEqualTo(AGORA);
        // gravado como veio (classes.md, SituacaoUsuarioRequest.motivo)
        assertThat(campo(registro, "motivo")).isEqualTo(motivo);
    }

    @Test
    @DisplayName("RS-37: desativar apaga o pedido de redefinição pendente da conta, na mesma transação")
    void alterarSituacao_desativar_deveApagarOPedidoDeRedefinicao() {
        Usuario maria = contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(false, MOTIVO), ID_DO_ADMIN);

        assertThat(maria.isAtivo()).isFalse();
        verify(redefinicaoSenhaRepository).deleteByUsuarioId(ID_DA_MARIA);
    }

    @Test
    @DisplayName("RS-37: desativar recusado (sem motivo, a própria conta) e reativar não apagam o pedido de redefinição")
    void alterarSituacao_naoDeveApagarOPedido_quandoRecusadoOuReativar() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        contaGravada(ID_DO_ADMIN, Perfil.ADMIN);
        Usuario inativa = conta(8L, Perfil.CIDADAO, false);
        when(usuarioRepository.findById(8L)).thenReturn(Optional.of(inativa));
        lenient().when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        assertThrows(CampoInvalidoException.class,
                () -> service.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(false, null), ID_DO_ADMIN));
        assertThrows(ConflitoException.class,
                () -> service.alterarSituacao(ID_DO_ADMIN, new SituacaoUsuarioRequest(false, MOTIVO), ID_DO_ADMIN));
        service.alterarSituacao(8L, new SituacaoUsuarioRequest(true, null), ID_DO_ADMIN);

        verify(redefinicaoSenhaRepository, never()).deleteByUsuarioId(anyLong());
    }

    @Test
    @DisplayName("RF-25 / CA-3, RS-51: reativar grava a conta ativa e um registro REATIVAR sem motivo, mesmo com motivo no corpo")
    void alterarSituacao_deveReativarERegistrarSemMotivo() {
        Usuario maria = conta(ID_DA_MARIA, Perfil.CIDADAO, false);
        when(usuarioRepository.findById(ID_DA_MARIA)).thenReturn(Optional.of(maria));
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(true, "curto"), ID_DO_ADMIN);

        assertThat(maria.isAtivo()).isTrue();
        DecisaoUsuario registro = registroGravado();
        assertThat(campo(registro, "acao")).isEqualTo(AcaoUsuario.REATIVAR);
        assertThat(campo(registro, "motivo")).isNull();
        assertThat(campo(registro, "autorId")).isEqualTo(ID_DO_ADMIN);
    }

    static Stream<Arguments> motivosInvalidos() {
        return Stream.of(
                Arguments.of("nulo", null, MENSAGEM_SEM_MOTIVO),
                Arguments.of("vazio", "", MENSAGEM_SEM_MOTIVO),
                Arguments.of("só espaços", "     ", MENSAGEM_SEM_MOTIVO),
                Arguments.of("só U+00A0", "\u00A0".repeat(10), MENSAGEM_SEM_MOTIVO),
                Arguments.of("9 caracteres", "Mudança 1", MENSAGEM_TAMANHO_MOTIVO),
                Arguments.of("9 no valor bruto, com espaços", " Mudança ", MENSAGEM_TAMANHO_MOTIVO));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("motivosInvalidos")
    @DisplayName("RS-51: desativar sem motivo válido não desativa nem registra")
    void alterarSituacao_deveRecusarMotivo_semDesativarNemRegistrar(String caso, String motivo, String mensagem) {
        Usuario maria = contaGravada(ID_DA_MARIA, Perfil.CIDADAO);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(false, motivo), ID_DO_ADMIN));

        assertThat(erro.getCampo()).isEqualTo("motivo");
        assertThat(erro.getMessage()).isEqualTo(mensagem);
        assertThat(maria.isAtivo()).isTrue();
        verify(usuarioRepository, never()).save(any());
        verifyNoInteractions(decisaoUsuarioRepository);
    }

    @Test
    @DisplayName("RF-25 / CA-8, RS-16: o mínimo de 10 conta o valor bruto, sem aparar")
    void alterarSituacao_deveContarOMotivoSemAparar() {
        Usuario maria = contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        service.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(false, " Mudança  "), ID_DO_ADMIN);

        assertThat(maria.isAtivo()).isFalse();
        assertThat(campo(registroGravado(), "motivo")).isEqualTo(" Mudança  ");
    }

    @ParameterizedTest(name = "ativo={0}")
    @ValueSource(booleans = {true, false})
    @DisplayName("RS-51: quando a situação não muda, nada é gravado nem registrado")
    void alterarSituacao_naoDeveGravar_quandoSituacaoIgual(boolean ativo) {
        when(usuarioRepository.findById(ID_DA_MARIA)).thenReturn(Optional.of(conta(ID_DA_MARIA, Perfil.CIDADAO, ativo)));

        UsuarioResumoResponse resposta = service.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(ativo, MOTIVO), ID_DO_ADMIN);

        assertThat(resposta.ativo()).isEqualTo(ativo);
        verify(usuarioRepository, never()).save(any());
        verifyNoInteractions(decisaoUsuarioRepository);
    }

    @Test
    @DisplayName("RS-51: tentativa recusada não deixa registro (RF-25 / CA-4, CA-6)")
    void alterarSituacao_recusada_naoDeveDeixarRegistro() {
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());
        contaGravada(ID_DO_ADMIN, Perfil.ADMIN);

        // RF-25 / CA-6: o 404 vem antes da conferência do motivo
        assertThrows(NaoEncontradoException.class,
                () -> service.alterarSituacao(99L, new SituacaoUsuarioRequest(false, null), ID_DO_ADMIN));
        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.alterarSituacao(ID_DO_ADMIN, new SituacaoUsuarioRequest(false, MOTIVO), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo("Você não pode desativar a própria conta.");
        verify(usuarioRepository, never()).save(any());
        verifyNoInteractions(decisaoUsuarioRepository);
    }

    @Test
    @DisplayName("RS-51, RS-23: a falha ao gravar o registro não é tratada, para a transação desfazer a mudança")
    void alterarSituacao_devePropagarAFalhaDoRegistro() {
        contaGravada(ID_DA_MARIA, Perfil.CIDADAO);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
        when(decisaoUsuarioRepository.save(any(DecisaoUsuario.class)))
                .thenThrow(new DataAccessResourceFailureException("falha simulada"));

        assertThrows(DataAccessResourceFailureException.class,
                () -> service.alterarSituacao(ID_DA_MARIA, new SituacaoUsuarioRequest(false, MOTIVO), ID_DO_ADMIN));
    }
}
