package br.com.tsugira.dto;

import jakarta.validation.constraints.NotBlank;

// sem @SenhaValida de propósito, como em SenhaRequest (RS-32)
public record ExclusaoContaRequest(@NotBlank(message = "Informe a senha atual.") String senhaAtual) {
}
