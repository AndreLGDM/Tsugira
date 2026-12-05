package br.com.tsugira.dto;

import br.com.tsugira.model.Uf;
import br.com.tsugira.validation.CnpjValido;
import br.com.tsugira.validation.LinkValido;
import br.com.tsugira.validation.ValorDeEnum;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record OrganizacaoRequest(
        // só o valor bruto (RS-16): vazio, tamanho e letra são conferidos no service, depois de normalizar
        @NotNull(message = "Informe o nome da organização.")
        @Size(max = 200, message = "O nome deve ter de 2 a 120 caracteres.")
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
        String link,

        // opcional; o service grava o valor normalizado (RS-52)
        @CnpjValido
        String cnpj) {

    // RS-16: apara antes da validação, para o tamanho mínimo valer para o que será gravado; o nome não, que o service normaliza
    public OrganizacaoRequest {
        descricao = descricao == null ? null : descricao.strip();
        cidade = cidade == null ? null : cidade.strip();
    }
}
