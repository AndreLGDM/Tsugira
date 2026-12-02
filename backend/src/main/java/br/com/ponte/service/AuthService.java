package br.com.ponte.service;

import java.nio.charset.StandardCharsets;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

import br.com.ponte.dto.LoginRequest;
import br.com.ponte.dto.UsuarioResumoResponse;
import br.com.ponte.exception.MuitasTentativasException;
import br.com.ponte.model.Usuario;
import br.com.ponte.repository.UsuarioRepository;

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
        if (tentativaLoginService.estaBloqueado(email)) {
            throw new MuitasTentativasException();
        }
        // o BCrypt corta a senha em 72 bytes e a aceitaria; recusa antes (ADR-022)
        if (senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            tentativaLoginService.registrarFalha(email);
            throw new BadCredentialsException("Senha longa demais");
        }
        try {
            authenticationManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email, senha));
        } catch (AuthenticationException e) {
            tentativaLoginService.registrarFalha(email);
            throw e;
        }
        tentativaLoginService.registrarSucesso(email);
        return usuarioRepository.findByEmail(email)
                .map(UsuarioResumoResponse::de)
                .orElseThrow(() -> new BadCredentialsException("Usuário removido durante o login"));
    }
}
