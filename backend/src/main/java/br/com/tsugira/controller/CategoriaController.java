package br.com.tsugira.controller;

import java.util.List;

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

import br.com.tsugira.dto.CategoriaRequest;
import br.com.tsugira.dto.CategoriaResponse;
import br.com.tsugira.dto.RemocaoCategoriaRequest;
import br.com.tsugira.dto.RenomeacaoCategoriaRequest;
import br.com.tsugira.service.CategoriaService;
import jakarta.validation.Valid;

/**
 * O perfil de cada rota está no SecurityConfig (RS-10). Nenhum método atende DELETE: a remoção leva motivo
 * e por isso é POST em /remocao; o DELETE na rota responde 405 (RS-49).
 */
@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public ResponseEntity<List<CategoriaResponse>> listar() {
        return ResponseEntity.ok(categoriaService.listar());
    }

    @PostMapping
    public ResponseEntity<CategoriaResponse> criar(@Valid @RequestBody CategoriaRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoriaService.criar(request, usuarioId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoriaResponse> atualizar(@PathVariable Long id,
            @Valid @RequestBody RenomeacaoCategoriaRequest request, @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(categoriaService.atualizar(id, request, usuarioId));
    }

    @PostMapping("/{id}/remocao")
    public ResponseEntity<Void> remover(@PathVariable Long id, @Valid @RequestBody RemocaoCategoriaRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        categoriaService.remover(id, request, usuarioId);
        return ResponseEntity.noContent().build();
    }
}
