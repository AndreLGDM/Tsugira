package br.com.tsugira.dto;

import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.StatusOrganizacao;

public record NomeRepetidoResponse(String nome, StatusOrganizacao status) {

    public static NomeRepetidoResponse de(Organizacao organizacao) {
        return new NomeRepetidoResponse(organizacao.getNome(), organizacao.getStatus());
    }
}
