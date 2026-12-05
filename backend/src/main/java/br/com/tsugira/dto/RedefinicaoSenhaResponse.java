package br.com.tsugira.dto;

/** Só se a senha nova é igual à anterior (RS-47); nenhum dado da conta (RS-22). */
public record RedefinicaoSenhaResponse(boolean senhaIgualAnterior) {
}
