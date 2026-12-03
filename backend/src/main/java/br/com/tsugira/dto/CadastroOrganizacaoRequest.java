package br.com.tsugira.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Null;

public record CadastroOrganizacaoRequest(
        @NotNull(message = "Informe os dados do responsável.")
        @Valid
        CadastroUsuarioRequest responsavel,

        @NotNull(message = "Informe os dados da organização.")
        @Valid
        OrganizacaoRequest organizacao,

        // existe para ser recusado (ADR-015); o service nunca o lê
        @Null(message = "O perfil não pode ser informado.")
        String perfil) {
}
