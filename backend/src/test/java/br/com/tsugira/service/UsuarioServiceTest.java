package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.UsuarioResponse;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 0);
    private static final String MENSAGEM_IDADE = "É preciso ter 18 anos ou mais para se cadastrar.";

    @Mock
    private UsuarioRepository usuarioRepository;

    @Spy
    private PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // RS-34: o relógio do servidor, fixado em 2026-12-01 (fuso de Brasília)
    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(AGORA);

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
}
