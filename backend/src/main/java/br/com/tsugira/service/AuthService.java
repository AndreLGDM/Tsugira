package br.com.tsugira.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

import br.com.tsugira.dto.LoginRequest;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.UsuarioRepository;
import br.com.tsugira.validation.SenhaValidaValidator;

@Service
public class AuthService {

    private final TentativaLoginService tentativaLoginService;
    private final UsuarioRepository usuarioRepository;
    private final AuthenticationManager authenticationManager;

    public AuthService(TentativaLoginService tentativaLoginService, UsuarioRepository usuarioRepository,
            AuthenticationManager authenticationManager) {
        this.tentativaLoginService = tentativaLoginService;
        this.usuarioRepository = usuarioRepository;
        this.authenticationManager = authenticationManager;
    }

    public UsuarioResumoResponse login(LoginRequest request) {
        String email = Usuario.normalizarEmail(request.email() == null ? "" : request.email());
        String senha = request.senha() == null ? "" : request.senha();
        // o e-mail longo não existe no banco: não entra no contador, para ele não crescer com lixo (RS-04)
        if (email.length() > 254) {
            throw new BadCredentialsException("E-mail longo demais");
        }
        // a conferência roda dentro do contador, que reserva a tentativa antes (ADR-027)
        boolean conferiu = tentativaLoginService.tentar(email, () -> {
            // o BCrypt corta a senha em 72 bytes e a aceitaria; recusa antes (ADR-022), e o caractere fora do conjunto (RS-03)
            if (!SenhaValidaValidator.conferivel(senha)) {
                return false;
            }
            try {
                authenticationManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email, senha));
                return true;
            } catch (InternalAuthenticationServiceException e) {
                // falha de infraestrutura (ex.: banco) não é senha errada: não conta e vira 500 (UC-03, ADR-027)
                throw new IllegalStateException("Falha ao conferir as credenciais", e);
            } catch (AuthenticationException e) {
                return false;
            }
        });
        if (!conferiu) {
            throw new BadCredentialsException("E-mail ou senha inválidos");
        }
        tentativaLoginService.registrarSucesso(email);
        return usuarioRepository.findByEmail(email)
                .map(UsuarioResumoResponse::de)
                .orElseThrow(() -> new BadCredentialsException("Usuário removido durante o login"));
    }
}
