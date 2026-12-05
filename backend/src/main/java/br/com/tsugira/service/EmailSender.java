package br.com.tsugira.service;

/** O envio do e-mail fica atrás desta interface: o perfil dev escreve no console, os demais usam SMTP (ADR-029). */
public interface EmailSender {

    /** {@code usuarioId} existe só para a implementação do console identificar a conta sem escrever o e-mail. */
    void enviarLinkRedefinicao(Long usuarioId, String destinatario, String link);
}
