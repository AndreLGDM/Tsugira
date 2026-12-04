package br.com.tsugira.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record StatusInscricaoRequest(
        @NotNull(message = "Escolha aceitar ou recusar a inscrição.")
        @Pattern(regexp = "ACEITA|RECUSADA", message = "Escolha aceitar ou recusar a inscrição.")
        String status) {
}
