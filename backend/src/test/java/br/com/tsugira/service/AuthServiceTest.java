package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.BooleanSupplier;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.dao.DataAccessResourceFailureException;

import br.com.tsugira.dto.LoginRequest;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.exception.MuitasTentativasException;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String EMAIL = "maria@exemplo.com";
    private static final String SENHA = "Tsugira#2026a";

    @Mock
    private TentativaLoginService tentativaLoginService;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService service;

    // resultados devolvidos pela conferência que o AuthService entregou a tentar
    private final List<Boolean> conferencias = new ArrayList<>();

    // o contador simulado executa a conferência recebida, como o real (ADR-027)
    private void contadorExecutaConferencia() {
        when(tentativaLoginService.tentar(anyString(), any())).thenAnswer(invocacao -> {
            boolean resultado = invocacao.<BooleanSupplier>getArgument(1).getAsBoolean();
            conferencias.add(resultado);
            return resultado;
        });
    }

    private Usuario maria() {
        Usuario usuario = mock(Usuario.class);
        when(usuario.getId()).thenReturn(7L);
        when(usuario.getNome()).thenReturn("Maria Souza");
        when(usuario.getEmail()).thenReturn(EMAIL);
        when(usuario.getPerfil()).thenReturn(Perfil.CIDADAO);
        when(usuario.isAtivo()).thenReturn(true);
        return usuario;
    }

    @Test
    @DisplayName("RF-04 / CA-1: login certo confere pelo AuthenticationManager dentro de tentar, zera o contador e devolve o resumo")
    void login_deveDevolverResumo_quandoCredenciaisCorretas() {
        contadorExecutaConferencia();
        Usuario maria = maria();
        when(authenticationManager.authenticate(any())).thenReturn(mock(Authentication.class));
        when(usuarioRepository.findByEmail(EMAIL)).thenReturn(Optional.of(maria));

        UsuarioResumoResponse resposta = service.login(new LoginRequest(EMAIL, SENHA));

        ArgumentCaptor<Authentication> captor = ArgumentCaptor.forClass(Authentication.class);
        verify(authenticationManager).authenticate(captor.capture());
        assertThat(captor.getValue()).isInstanceOf(UsernamePasswordAuthenticationToken.class);
        assertThat(captor.getValue().getPrincipal()).isEqualTo(EMAIL);
        assertThat(captor.getValue().getCredentials()).isEqualTo(SENHA);
        assertThat(conferencias).containsExactly(true);
        InOrder ordem = inOrder(tentativaLoginService);
        ordem.verify(tentativaLoginService).tentar(eq(EMAIL), any());
        ordem.verify(tentativaLoginService).registrarSucesso(EMAIL);
        assertThat(resposta.id()).isEqualTo(7L);
        assertThat(resposta.perfil()).isEqualTo(Perfil.CIDADAO);
    }

    @Test
    @DisplayName("RF-04 / CA-2, RS-03: senha errada é a conferência que devolve falso, e o service lança BadCredentialsException")
    void login_deveContarFalha_quandoSenhaErrada() {
        contadorExecutaConferencia();
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("senha"));

        assertThrows(BadCredentialsException.class, () -> service.login(new LoginRequest(EMAIL, "errada123")));

        verify(tentativaLoginService).tentar(eq(EMAIL), any());
        assertThat(conferencias).containsExactly(false);
        verify(tentativaLoginService, never()).registrarSucesso(anyString());
    }

    @Test
    @DisplayName("RF-04 / CA-6, RS-04: e-mail bloqueado recebe MuitasTentativasException sem conferir a senha")
    void login_deveRecusarSemConferirSenha_quandoEmailBloqueado() {
        when(tentativaLoginService.tentar(eq(EMAIL), any())).thenThrow(new MuitasTentativasException());

        assertThrows(MuitasTentativasException.class, () -> service.login(new LoginRequest(EMAIL, SENHA)));

        verifyNoInteractions(authenticationManager, usuarioRepository);
        verify(tentativaLoginService, never()).registrarSucesso(anyString());
    }

    @Test
    @DisplayName("RS-03: senha acima de 72 bytes é a conferência que devolve falso e nunca chega ao AuthenticationManager (ADR-022)")
    void login_deveRecusarSemAuthenticationManager_quandoSenhaAcimaDe72Bytes() {
        contadorExecutaConferencia();
        String senha72Bytes = "a".repeat(71) + "1";

        assertThrows(BadCredentialsException.class, () -> service.login(new LoginRequest(EMAIL, senha72Bytes + "x")));

        verify(tentativaLoginService).tentar(eq(EMAIL), any());
        assertThat(conferencias).containsExactly(false);
        verify(tentativaLoginService, never()).registrarSucesso(anyString());
        verifyNoInteractions(authenticationManager);
        verifyNoInteractions(usuarioRepository);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Ação2026#", "Tsugirá#2026", "Tsugira 2026!", "Tsugira#2026€"})
    @DisplayName("RS-03, RS-04, RF-04 / CA-9: senha com caractere fora do conjunto conta como falha e não chega ao AuthenticationManager")
    void login_deveRecusarSemAuthenticationManager_quandoSenhaComCaractereForaDoConjunto(String senha) {
        contadorExecutaConferencia();

        assertThrows(BadCredentialsException.class, () -> service.login(new LoginRequest(EMAIL, senha)));

        verify(tentativaLoginService).tentar(eq(EMAIL), any());
        assertThat(conferencias).containsExactly(false);
        verify(tentativaLoginService, never()).registrarSucesso(anyString());
        verifyNoInteractions(authenticationManager);
        verifyNoInteractions(usuarioRepository);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"abcdefg1", "a"})
    @DisplayName("RF-04 / CA-10, RS-02: no login, tamanho mínimo e composição não são conferidos: a senha antiga chega ao AuthenticationManager")
    void login_deveConferirPeloAuthenticationManager_quandoSenhaAntigaForaDaComposicao(String senha) {
        contadorExecutaConferencia();
        Usuario maria = maria();
        when(authenticationManager.authenticate(any())).thenReturn(mock(Authentication.class));
        when(usuarioRepository.findByEmail(EMAIL)).thenReturn(Optional.of(maria));

        UsuarioResumoResponse resposta = service.login(new LoginRequest(EMAIL, senha));

        ArgumentCaptor<Authentication> captor = ArgumentCaptor.forClass(Authentication.class);
        verify(authenticationManager).authenticate(captor.capture());
        assertThat(captor.getValue().getCredentials()).isEqualTo(senha);
        assertThat(conferencias).containsExactly(true);
        assertThat(resposta.id()).isEqualTo(7L);
    }

    @Test
    @DisplayName("RS-04: e-mail acima de 254 caracteres não entra no contador nem consulta o banco")
    void login_deveRecusarSemContadorNemBanco_quandoEmailAcimaDe254() {
        String email255 = "a".repeat(243) + "@exemplo.com";

        assertThrows(BadCredentialsException.class, () -> service.login(new LoginRequest(email255, SENHA)));

        verifyNoInteractions(tentativaLoginService, usuarioRepository, authenticationManager);
    }

    @Test
    @DisplayName("RS-04, RS-16: variação de maiúsculas e espaços é o mesmo e-mail no contador e na conferência")
    void login_deveNormalizarEmail_antesDoContadorEDaConferencia() {
        contadorExecutaConferencia();
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("senha"));

        assertThrows(AuthenticationException.class, () -> service.login(new LoginRequest("  MARIA@Exemplo.com ", "errada123")));

        verify(tentativaLoginService).tentar(eq(EMAIL), any());
        ArgumentCaptor<Authentication> captor = ArgumentCaptor.forClass(Authentication.class);
        verify(authenticationManager).authenticate(captor.capture());
        assertThat(captor.getValue().getPrincipal()).isEqualTo(EMAIL);
    }

    @Test
    @DisplayName("RS-04: erro inesperado na conferência segue para quem chamou, sem virar 401 nem zerar o contador")
    void login_devePropagarErro_quandoConferenciaFalhaSemSerCredencial() {
        contadorExecutaConferencia();
        IllegalStateException erro = new IllegalStateException("falha inesperada");
        when(authenticationManager.authenticate(any())).thenThrow(erro);

        IllegalStateException lancada = assertThrows(IllegalStateException.class,
                () -> service.login(new LoginRequest(EMAIL, SENHA)));

        assertThat(lancada).isSameAs(erro);
        assertThat(conferencias).isEmpty();
        verify(tentativaLoginService, never()).registrarSucesso(anyString());
        verifyNoInteractions(usuarioRepository);
    }

    @Test
    @DisplayName("RS-04: falha de banco embrulhada pelo provedor (InternalAuthenticationServiceException) escapa da conferência como erro que não é de credencial, sem contar falha")
    void login_devePropagarErroNaoDeCredencial_quandoProvedorEmbrulhaFalhaDeBanco() {
        contadorExecutaConferencia();
        // é assim que o DaoAuthenticationProvider entrega um erro do UserDetailsService (ex.: banco fora do ar)
        when(authenticationManager.authenticate(any())).thenThrow(new InternalAuthenticationServiceException(
                "falha ao carregar o usuário", new DataAccessResourceFailureException("banco fora do ar")));

        Exception lancada = assertThrows(Exception.class, () -> service.login(new LoginRequest(EMAIL, SENHA)));

        // não pode virar 401: a conferência não devolveu falso, a exceção escapou dela (UC-03, ADR-027)
        assertThat(lancada).isNotInstanceOf(AuthenticationException.class);
        assertThat(conferencias).isEmpty();
        verify(tentativaLoginService, never()).registrarSucesso(anyString());
        verifyNoInteractions(usuarioRepository);
    }
}
