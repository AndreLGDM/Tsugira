package br.com.tsugira.dto;

import br.com.tsugira.validation.SenhaValida;
import jakarta.validation.constraints.NotBlank;

// senhaAtual sem @SenhaValida de propósito: caractere fora do conjunto ou mais de 72 caracteres é "senha atual incorreta" (RS-32)
public record SenhaRequest(
        @NotBlank(message = "Informe a senha atual.")
        String senhaAtual,

        @SenhaValida
        String novaSenha) {
}
