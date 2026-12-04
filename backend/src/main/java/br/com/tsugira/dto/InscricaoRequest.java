package br.com.tsugira.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** O limite de 500 vale no valor bruto; quem tira os invisíveis é o service (RS-16). Dono e status não existem aqui (RS-12). */
public record InscricaoRequest(
        @NotNull(message = "Escolha a oportunidade.")
        Long oportunidadeId,

        @Size(max = 500, message = "A mensagem pode ter no máximo 500 caracteres.")
        String mensagem) {
}
