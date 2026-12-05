package br.com.tsugira.dto;

import jakarta.validation.constraints.NotBlank;

// sem conferência de formato nem de tamanho: e-mail ruim recebe o mesmo 202 de qualquer outro (RS-36)
public record PedidoRedefinicaoRequest(@NotBlank(message = "Informe o e-mail.") String email) {
}
