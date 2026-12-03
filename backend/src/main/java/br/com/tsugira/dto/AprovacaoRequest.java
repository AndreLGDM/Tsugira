package br.com.tsugira.dto;

import java.util.Set;

import br.com.tsugira.model.ConferenciaAprovacao;
import br.com.tsugira.validation.ValorDeEnum;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Texto, e não a enumeração, para o valor desconhecido chegar à validação e sair em campos.conferencias.
 * O tamanho da observação (10 a 500, depois de aparada) é conferido no service.
 */
public record AprovacaoRequest(
        @NotEmpty(message = "Marque pelo menos um item conferido.")
        @ValorDeEnum(ConferenciaAprovacao.class)
        Set<String> conferencias,

        @NotBlank(message = "Escreva uma observação sobre a aprovação.")
        @Size(max = 1000, message = "A observação deve ter de 10 a 500 caracteres.")
        String observacao,

        @NotNull(message = "Informe a versão dos dados conferidos.")
        Long versao) {
}
