package br.com.tsugira.dto;

import java.util.List;

/** Só contagens: nenhum dado de pessoa nem de organização (RS-22). */
public record IndicadoresResponse(List<ContagemResponse> porCategoria, List<ContagemResponse> porPublicoPrioritario) {
}
