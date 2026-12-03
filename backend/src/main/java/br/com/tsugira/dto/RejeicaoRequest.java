package br.com.tsugira.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RejeicaoRequest(
        @NotBlank(message = "Informe o motivo da rejeição.")
        @Size(min = 10, max = 500, message = "O motivo deve ter de 10 a 500 caracteres.")
        String motivo) {
}
