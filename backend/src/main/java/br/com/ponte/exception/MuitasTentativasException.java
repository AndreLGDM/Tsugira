package br.com.ponte.exception;

public class MuitasTentativasException extends RuntimeException {

    public MuitasTentativasException() {
        super("Muitas tentativas. Aguarde 15 minutos e tente de novo.");
    }
}
