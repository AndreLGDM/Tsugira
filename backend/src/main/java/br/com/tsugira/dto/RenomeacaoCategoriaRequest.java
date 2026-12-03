package br.com.tsugira.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// o mínimo de 10 do motivo é conferido no service, para o motivo vazio responder sempre "Informe o motivo."
public record RenomeacaoCategoriaRequest(
        @NotNull(message = "Informe o nome da categoria.")
        @Size(max = 200, message = "O nome deve ter de 3 a 60 caracteres.")
        String nome,
        @NotBlank(message = "Informe o motivo.")
        @Size(max = 500, message = "O motivo deve ter de 10 a 500 caracteres.")
        String motivo) {
}
