package br.com.tsugira.controller;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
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

import br.com.tsugira.dto.AnaliseOrganizacaoResponse;
import br.com.tsugira.dto.AprovacaoRequest;
import br.com.tsugira.dto.CadastroOrganizacaoRequest;
import br.com.tsugira.dto.DecisaoResponse;
import br.com.tsugira.dto.MinhaOportunidadeResponse;
import br.com.tsugira.dto.OrganizacaoRequest;
import br.com.tsugira.dto.OrganizacaoResponse;
import br.com.tsugira.dto.PaginaResponse;
import br.com.tsugira.dto.RejeicaoRequest;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.service.OportunidadeService;
import br.com.tsugira.service.OrganizacaoService;
import jakarta.validation.Valid;

/** O perfil de cada rota está no SecurityConfig (RS-10). */
@RestController
@RequestMapping("/api/organizacoes")
public class OrganizacaoController {

    private final OrganizacaoService organizacaoService;
    private final OportunidadeService oportunidadeService;

    public OrganizacaoController(OrganizacaoService organizacaoService, OportunidadeService oportunidadeService) {
        this.organizacaoService = organizacaoService;
        this.oportunidadeService = oportunidadeService;
    }

    @PostMapping
    public ResponseEntity<OrganizacaoResponse> cadastrar(@Valid @RequestBody CadastroOrganizacaoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(organizacaoService.cadastrar(request));
    }

    @GetMapping("/minha")
    public ResponseEntity<OrganizacaoResponse> buscarMinha(@AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(organizacaoService.buscarMinha(usuarioId));
    }

    @PutMapping("/minha")
    public ResponseEntity<OrganizacaoResponse> atualizarMinha(@Valid @RequestBody OrganizacaoRequest request,
            @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(organizacaoService.atualizarMinha(request, usuarioId));
    }

    @GetMapping("/minha/oportunidades")
    public ResponseEntity<PaginaResponse<MinhaOportunidadeResponse>> listarMinhasOportunidades(
            @AuthenticationPrincipal Long usuarioId, Pageable pageable) {
        return ResponseEntity.ok(PaginaResponse.de(oportunidadeService.listarMinhas(usuarioId, pageable)));
    }

    @GetMapping
    public ResponseEntity<PaginaResponse<OrganizacaoResponse>> listar(
            @RequestParam(required = false) StatusOrganizacao status,
            @RequestParam(defaultValue = "false") boolean contaExcluida, Pageable pageable) {
        return ResponseEntity.ok(PaginaResponse.de(organizacaoService.listar(status, contaExcluida, pageable)));
    }

    @PostMapping("/{id}/aprovacao")
    public ResponseEntity<OrganizacaoResponse> aprovar(@PathVariable Long id,
            @Valid @RequestBody AprovacaoRequest request, @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(organizacaoService.aprovar(id, request, usuarioId));
    }

    @PostMapping("/{id}/rejeicao")
    public ResponseEntity<OrganizacaoResponse> rejeitar(@PathVariable Long id,
            @Valid @RequestBody RejeicaoRequest request, @AuthenticationPrincipal Long usuarioId) {
        return ResponseEntity.ok(organizacaoService.rejeitar(id, request, usuarioId));
    }

    @GetMapping("/{id}/decisoes")
    public ResponseEntity<List<DecisaoResponse>> listarDecisoes(@PathVariable Long id) {
        return ResponseEntity.ok(organizacaoService.listarDecisoes(id));
    }

    @GetMapping("/{id}/analise")
    public ResponseEntity<AnaliseOrganizacaoResponse> consultarAnalise(@PathVariable Long id) {
        return ResponseEntity.ok(organizacaoService.consultarAnalise(id));
    }
}
