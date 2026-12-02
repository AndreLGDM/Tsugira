package br.com.ponte.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.ponte.dto.LoginRequest;
import br.com.ponte.dto.UsuarioResumoResponse;
import br.com.ponte.service.AuthService;
import br.com.ponte.service.TokenService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final TokenService tokenService;

    public AuthController(AuthService authService, TokenService tokenService) {
        this.authService = authService;
        this.tokenService = tokenService;
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResumoResponse> login(@RequestBody LoginRequest request) {
        UsuarioResumoResponse resposta = authService.login(request);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, tokenService.emitirCookie(resposta.id()).toString())
                .body(resposta);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, tokenService.cookieDeEncerramento().toString())
                .build();
    }
}
