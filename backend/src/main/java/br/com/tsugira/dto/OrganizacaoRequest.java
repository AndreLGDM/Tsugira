package br.com.tsugira.dto;

import br.com.tsugira.model.Uf;
import br.com.tsugira.validation.LinkValido;
import br.com.tsugira.validation.ValorDeEnum;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OrganizacaoRequest(
        @NotBlank(message = "Informe o nome da organização.")
        @Size(min = 2, max = 120, message = "O nome deve ter de 2 a 120 caracteres.")
        String nome,

        @NotBlank(message = "Informe a descrição da organização.")
        @Size(min = 20, max = 1000, message = "A descrição deve ter de 20 a 1000 caracteres.")
        String descricao,

        @NotBlank(message = "Informe a cidade.")
        @Size(min = 2, max = 80, message = "A cidade deve ter de 2 a 80 caracteres.")
        String cidade,

        @ValorDeEnum(value = Uf.class, message = "Escolha o estado.")
        String uf,

        @LinkValido
        String link) {

    // RS-16: apara antes da validação, para o tamanho mínimo valer para o que será gravado
    public OrganizacaoRequest {
        nome = nome == null ? null : nome.strip();
        descricao = descricao == null ? null : descricao.strip();
        cidade = cidade == null ? null : cidade.strip();
    }
}
