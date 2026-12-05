package br.com.tsugira.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// o motivo só é obrigatório com ativo falso, e isso o service confere, no valor bruto (RS-51)
public record SituacaoUsuarioRequest(
        @NotNull(message = "Informe a situação da conta.")
        Boolean ativo,

        @Size(max = 500, message = "O motivo deve ter de 10 a 500 caracteres.")
        String motivo) {
}
