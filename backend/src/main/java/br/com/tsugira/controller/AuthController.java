package br.com.tsugira.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.tsugira.dto.LoginRequest;
import br.com.tsugira.dto.PedidoRedefinicaoRequest;
import br.com.tsugira.dto.RedefinicaoSenhaRequest;
import br.com.tsugira.dto.RedefinicaoSenhaResponse;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.dto.VazamentoSenhaRequest;
import br.com.tsugira.dto.VazamentoSenhaResponse;
import br.com.tsugira.service.AuthService;
import br.com.tsugira.service.RedefinicaoSenhaService;
import br.com.tsugira.service.TokenService;
import br.com.tsugira.service.VazamentoSenhaService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final TokenService tokenService;
    private final VazamentoSenhaService vazamentoSenhaService;
    private final RedefinicaoSenhaService redefinicaoSenhaService;

    public AuthController(AuthService authService, TokenService tokenService,
            VazamentoSenhaService vazamentoSenhaService, RedefinicaoSenhaService redefinicaoSenhaService) {
        this.authService = authService;
        this.tokenService = tokenService;
        this.vazamentoSenhaService = vazamentoSenhaService;
        this.redefinicaoSenhaService = redefinicaoSenhaService;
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

    @PostMapping("/senha/vazamento")
    public ResponseEntity<VazamentoSenhaResponse> consultarVazamento(@Valid @RequestBody VazamentoSenhaRequest request) {
        return ResponseEntity.ok(vazamentoSenhaService.consultarVazamento(request));
    }

    // RS-36: a mesma resposta exista a conta ou não
    @PostMapping("/senha/pedido")
    public ResponseEntity<Void> pedirRedefinicao(@Valid @RequestBody PedidoRedefinicaoRequest request) {
        redefinicaoSenhaService.pedirRedefinicao(request);
        return ResponseEntity.accepted().build();
    }

    // nenhuma sessão é aberta (RS-39); o cookie antigo, se vier, é apagado
    @PostMapping("/senha/redefinicao")
    public ResponseEntity<RedefinicaoSenhaResponse> redefinirSenha(@Valid @RequestBody RedefinicaoSenhaRequest request) {
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, tokenService.cookieDeEncerramento().toString())
                .body(redefinicaoSenhaService.redefinirSenha(request));
    }
}
