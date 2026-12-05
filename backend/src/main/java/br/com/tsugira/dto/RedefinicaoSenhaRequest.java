package br.com.tsugira.dto;

import br.com.tsugira.validation.SenhaValida;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RedefinicaoSenhaRequest(
        // 32 bytes em Base64 para URL, sem preenchimento: 43 caracteres (RS-37)
        @NotNull(message = "Este link não vale mais. Peça um novo.")
        @Size(min = 43, max = 43, message = "Este link não vale mais. Peça um novo.")
        String token,

        @SenhaValida
        String senha) {
}
