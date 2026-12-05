package br.com.tsugira.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.tsugira.dto.IndicadoresResponse;
import br.com.tsugira.service.OportunidadeService;

/** Indicadores públicos (UC-12): só contagens, sem dado pessoal (RS-22). */
@RestController
@RequestMapping("/api/indicadores")
public class IndicadorController {

    private final OportunidadeService oportunidadeService;

    private final boolean demonstracao;

    public IndicadorController(OportunidadeService oportunidadeService, @Value("${DEMO_ATIVA:false}") boolean demonstracao) {
        this.oportunidadeService = oportunidadeService;
        this.demonstracao = demonstracao;
    }

    @GetMapping
    public ResponseEntity<IndicadoresResponse> consultar() {
        return ResponseEntity.ok(oportunidadeService.calcularIndicadores(demonstracao));
    }
}
