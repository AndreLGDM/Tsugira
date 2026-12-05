package br.com.tsugira.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.tsugira.dto.BuscaUsuariosRequest;
import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.ExclusaoContaRequest;
import br.com.tsugira.dto.PaginaResponse;
import br.com.tsugira.dto.SenhaRequest;
import br.com.tsugira.dto.SituacaoUsuarioRequest;
import br.com.tsugira.dto.UsuarioRequest;
import br.com.tsugira.dto.UsuarioResponse;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.service.TokenService;
import br.com.tsugira.service.UsuarioService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    private final TokenService tokenService;

    public UsuarioController(UsuarioService usuarioService, TokenService tokenService) {
        this.usuarioService = usuarioService;
        this.tokenService = tokenService;
    }

    @PostMapping
    public ResponseEntity<UsuarioResumoResponse> cadastrarCidadao(@Valid @RequestBody CadastroUsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.cadastrarCidadao(request));
    }

    @GetMapping("/eu")
    public ResponseEntity<UsuarioResponse> buscarEu(@AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(usuarioService.buscarEu(usuarioId));
    }

    @PutMapping("/eu")
    public ResponseEntity<UsuarioResponse> atualizarEu(@Valid @RequestBody UsuarioRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(usuarioService.atualizarEu(request, usuarioId));
    }

    // RS-40: a troca encerra as outras sessões; esta recebe um cookie novo, emitido depois do corte
    @PutMapping("/eu/senha")
    public ResponseEntity<Void> alterarSenha(@Valid @RequestBody SenhaRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        usuarioService.alterarSenha(request, usuarioId);
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, tokenService.emitirCookie(usuarioId).toString()).build();
    }

    @PostMapping("/eu/exclusao")
    public ResponseEntity<Void> excluirConta(@Valid @RequestBody ExclusaoContaRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        usuarioService.excluirConta(request, usuarioId);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, tokenService.cookieDeEncerramento().toString()).build();
    }

    // POST e não GET: o termo da busca é dado pessoal e não viaja em URL (RS-33)
    @PostMapping("/busca")
    public ResponseEntity<PaginaResponse<UsuarioResumoResponse>> listar(@Valid @RequestBody BuscaUsuariosRequest request,
            Pageable pageable) {
        return ResponseEntity.ok(PaginaResponse.de(usuarioService.listar(request, pageable)));
    }

    @PutMapping("/{id}/situacao")
    public ResponseEntity<UsuarioResumoResponse> alterarSituacao(@PathVariable Long id,
            @Valid @RequestBody SituacaoUsuarioRequest request, @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(usuarioService.alterarSituacao(id, request, usuarioId));
    }
}
