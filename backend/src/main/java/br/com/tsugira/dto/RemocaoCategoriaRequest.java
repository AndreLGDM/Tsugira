package br.com.tsugira.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RemocaoCategoriaRequest(
        @NotBlank(message = "Informe o motivo.")
        @Size(max = 500, message = "O motivo deve ter de 10 a 500 caracteres.")
        String motivo) {
}
