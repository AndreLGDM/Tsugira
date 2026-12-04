package br.com.tsugira.dto;

import jakarta.validation.constraints.Size;

/** Opcional no DTO: a dona remove sem motivo; para o ADMIN, o service confere o mínimo (RS-50). Sem aparar nem normalizar. */
public record RemocaoOportunidadeRequest(
        @Size(max = 500, message = "O motivo deve ter de 10 a 500 caracteres.")
        String motivo) {
}
