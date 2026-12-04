package br.com.tsugira.dto;

import jakarta.validation.constraints.Size;

public record InscricaoMensagemRequest(
        @Size(max = 500, message = "A mensagem pode ter no máximo 500 caracteres.")
        String mensagem) {
}
