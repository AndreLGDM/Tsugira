package br.com.tsugira.dto;

import br.com.tsugira.validation.SenhaValida;

public record VazamentoSenhaRequest(@SenhaValida String senha) {
}
