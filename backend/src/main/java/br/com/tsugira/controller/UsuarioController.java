package br.com.tsugira.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.UsuarioResponse;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.service.UsuarioService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping
    public ResponseEntity<UsuarioResumoResponse> cadastrarCidadao(@Valid @RequestBody CadastroUsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.cadastrarCidadao(request));
    }

    @GetMapping("/eu")
    public ResponseEntity<UsuarioResponse> buscarEu(@AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(usuarioService.buscarEu(usuarioId));
    }
}
