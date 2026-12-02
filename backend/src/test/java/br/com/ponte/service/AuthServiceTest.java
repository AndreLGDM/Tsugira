package br.com.ponte.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;

import br.com.ponte.dto.LoginRequest;
import br.com.ponte.dto.UsuarioResumoResponse;
import br.com.ponte.exception.MuitasTentativasException;
import br.com.ponte.model.Perfil;
import br.com.ponte.model.Usuario;
import br.com.ponte.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String EMAIL = "maria@exemplo.com";
    private static final String SENHA = "Ponte#2026a";

    @Mock
    private TentativaLoginService tentativaLoginService;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService service;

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
    @DisplayName("RF-04 / CA-1: login certo confere pelo AuthenticationManager, zera o contador e devolve o resumo")
    void login_deveDevolverResumo_quandoCredenciaisCorretas() {
        Usuario maria = maria();
        when(authenticationManager.authenticate(any())).thenReturn(mock(Authentication.class));
        when(usuarioRepository.findByEmail(EMAIL)).thenReturn(Optional.of(maria));

        UsuarioResumoResponse resposta = service.login(new LoginRequest(EMAIL, SENHA));

        ArgumentCaptor<Authentication> captor = ArgumentCaptor.forClass(Authentication.class);
        verify(authenticationManager).authenticate(captor.capture());
        assertThat(captor.getValue()).isInstanceOf(UsernamePasswordAuthenticationToken.class);
        assertThat(captor.getValue().getPrincipal()).isEqualTo(EMAIL);
        assertThat(captor.getValue().getCredentials()).isEqualTo(SENHA);
        verify(tentativaLoginService).registrarSucesso(EMAIL);
        assertThat(resposta.id()).isEqualTo(7L);
        assertThat(resposta.perfil()).isEqualTo(Perfil.CIDADAO);
    }

    @Test
    @DisplayName("RF-04 / CA-2, RS-03: senha errada registra a falha e lança AuthenticationException")
    void login_deveRegistrarFalha_quandoSenhaErrada() {
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("senha"));

        assertThrows(AuthenticationException.class, () -> service.login(new LoginRequest(EMAIL, "errada123")));

        verify(tentativaLoginService).registrarFalha(EMAIL);
        verify(tentativaLoginService, never()).registrarSucesso(anyString());
    }

    @Test
    @DisplayName("RF-04 / CA-6, RS-04: e-mail bloqueado recebe MuitasTentativasException sem conferir a senha")
    void login_deveRecusarSemConferirSenha_quandoEmailBloqueado() {
        when(tentativaLoginService.estaBloqueado(EMAIL)).thenReturn(true);

        assertThrows(MuitasTentativasException.class, () -> service.login(new LoginRequest(EMAIL, SENHA)));

        verifyNoInteractions(authenticationManager);
        verify(tentativaLoginService, never()).registrarFalha(anyString());
    }

    @Test
    @DisplayName("RS-03: senha acima de 72 bytes conta como falha e nunca chega ao AuthenticationManager (ADR-022)")
    void login_deveRecusarSemAuthenticationManager_quandoSenhaAcimaDe72Bytes() {
        String senha72Bytes = "a".repeat(71) + "1";

        assertThrows(BadCredentialsException.class, () -> service.login(new LoginRequest(EMAIL, senha72Bytes + "x")));

        verify(tentativaLoginService).estaBloqueado(EMAIL);
        verify(tentativaLoginService).registrarFalha(EMAIL);
        verifyNoInteractions(authenticationManager);
        verifyNoInteractions(usuarioRepository);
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
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("senha"));

        assertThrows(AuthenticationException.class, () -> service.login(new LoginRequest("  MARIA@Exemplo.com ", "errada123")));

        verify(tentativaLoginService).estaBloqueado(EMAIL);
        verify(tentativaLoginService).registrarFalha(EMAIL);
        ArgumentCaptor<Authentication> captor = ArgumentCaptor.forClass(Authentication.class);
        verify(authenticationManager).authenticate(captor.capture());
        assertThat(captor.getValue().getPrincipal()).isEqualTo(EMAIL);
    }
}
