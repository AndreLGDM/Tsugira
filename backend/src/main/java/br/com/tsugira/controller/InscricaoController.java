package br.com.tsugira.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.tsugira.dto.InscricaoMensagemRequest;
import br.com.tsugira.dto.InscricaoRequest;
import br.com.tsugira.dto.InscricaoResponse;
import br.com.tsugira.dto.InscricoesOportunidadeResponse;
import br.com.tsugira.dto.InscritoResponse;
import br.com.tsugira.dto.PaginaResponse;
import br.com.tsugira.dto.StatusInscricaoRequest;
import br.com.tsugira.service.InscricaoService;
import jakarta.validation.Valid;

/** O perfil de cada rota está no SecurityConfig (RS-10); o dono é conferido no service (RS-11). */
@RestController
@RequestMapping("/api/inscricoes")
public class InscricaoController {

    private final InscricaoService inscricaoService;

    public InscricaoController(InscricaoService inscricaoService) {
        this.inscricaoService = inscricaoService;
    }

    // sem Location: a inscrição não tem rota de leitura por id
    @PostMapping
    public ResponseEntity<InscricaoResponse> criar(@Valid @RequestBody InscricaoRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.status(201).body(inscricaoService.criar(request, usuarioId));
    }

    @GetMapping("/minhas")
    public ResponseEntity<PaginaResponse<InscricaoResponse>> listarMinhas(
            @RequestParam(required = false) Long oportunidadeId, @AuthenticationPrincipal Long usuarioId,
            Pageable pageable) {
        return ResponseEntity.ok(PaginaResponse.de(inscricaoService.listarMinhas(oportunidadeId, usuarioId, pageable)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InscricaoResponse> atualizarMensagem(@PathVariable Long id,
            @Valid @RequestBody InscricaoMensagemRequest request, @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(inscricaoService.atualizarMensagem(id, request, usuarioId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelar(@PathVariable Long id, @AuthenticationPrincipal Long usuarioId) {
        inscricaoService.cancelar(id, usuarioId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<InscricoesOportunidadeResponse> listarPorOportunidade(@RequestParam Long oportunidadeId,
            @AuthenticationPrincipal Long usuarioId, Pageable pageable) {
        return ResponseEntity.ok(inscricaoService.listarPorOportunidade(oportunidadeId, usuarioId, pageable));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<InscritoResponse> alterarStatus(@PathVariable Long id,
            @Valid @RequestBody StatusInscricaoRequest request, @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(inscricaoService.alterarStatus(id, request, usuarioId));
    }
}
