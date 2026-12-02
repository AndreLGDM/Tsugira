package br.com.tsugira.exception;

/** Sem mensagem e sem causa: o motivo, o status e o endereço da consulta ficam só no log do service. */
public class ConsultaDeVazamentoIndisponivelException extends RuntimeException {

    public ConsultaDeVazamentoIndisponivelException() {
        super(null, null);
    }
}
