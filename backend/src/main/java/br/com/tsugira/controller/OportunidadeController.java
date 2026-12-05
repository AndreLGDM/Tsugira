package br.com.tsugira.controller;

import java.net.URI;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.tsugira.dto.OportunidadeDetalheResponse;
import br.com.tsugira.dto.OportunidadeRequest;
import br.com.tsugira.dto.OportunidadeResponse;
import br.com.tsugira.dto.PaginaResponse;
import br.com.tsugira.dto.RemocaoOportunidadeRequest;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.service.OportunidadeService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** O perfil de cada rota está no SecurityConfig (RS-10). DELETE não tem método: a remoção é o POST em /remocao (RS-50). */
@RestController
@RequestMapping("/api/oportunidades")
public class OportunidadeController {

    private final OportunidadeService oportunidadeService;

    public OportunidadeController(OportunidadeService oportunidadeService) {
        this.oportunidadeService = oportunidadeService;
    }

    @GetMapping
    public ResponseEntity<PaginaResponse<OportunidadeResponse>> buscar(
            @RequestParam(required = false) @Size(min = 2, max = 80, message = "A cidade deve ter de 2 a 80 caracteres.") String cidade,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) PublicoPrioritario publicoPrioritario,
            @RequestParam(required = false) String texto, Pageable pageable) {
        // o tamanho do texto é conferido no service, depois de aparado (RS-16)
        return ResponseEntity.ok(PaginaResponse.de(
                oportunidadeService.buscar(cidade, categoriaId, publicoPrioritario, texto, pageable)));
    }

    // required = false com @NotNull: o termo ausente sai em campos, com a mesma mensagem do tamanho (RS-16)
    @GetMapping("/cidades")
    public ResponseEntity<List<String>> sugerirCidades(
            @RequestParam(required = false) @NotNull(message = "O termo deve ter de 2 a 80 caracteres.")
            @Size(min = 2, max = 80, message = "O termo deve ter de 2 a 80 caracteres.") String termo) {
        return ResponseEntity.ok(oportunidadeService.sugerirCidades(termo));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OportunidadeDetalheResponse> detalhar(@PathVariable Long id) {
        return ResponseEntity.ok(oportunidadeService.detalhar(id));
    }

    @PostMapping
    public ResponseEntity<OportunidadeResponse> criar(@Valid @RequestBody OportunidadeRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        OportunidadeResponse criada = oportunidadeService.criar(request, usuarioId);
        return ResponseEntity.created(URI.create("/api/oportunidades/" + criada.id())).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<OportunidadeResponse> atualizar(@PathVariable Long id,
            @Valid @RequestBody OportunidadeRequest request, @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(oportunidadeService.atualizar(id, request, usuarioId));
    }

    @PostMapping("/{id}/remocao")
    public ResponseEntity<Void> remover(@PathVariable Long id,
            @Valid @RequestBody(required = false) RemocaoOportunidadeRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        oportunidadeService.remover(id, request, usuarioId);
        return ResponseEntity.noContent().build();
    }
}
