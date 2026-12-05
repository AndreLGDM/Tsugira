package br.com.tsugira.exception;

public class MuitasTentativasException extends RuntimeException {

    public MuitasTentativasException() {
        this("Muitas tentativas. Aguarde 15 minutos e tente de novo.");
    }

    public MuitasTentativasException(String mensagem) {
        super(mensagem);
    }
}
