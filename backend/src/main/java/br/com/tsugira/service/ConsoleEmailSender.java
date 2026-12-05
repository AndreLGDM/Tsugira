package br.com.tsugira.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

/** Só no perfil dev (RS-42): o link vai para o console, com o id da conta; nunca o e-mail nem o nome. */
@Component
@Profile("dev")
public class ConsoleEmailSender implements EmailSender {

    private static final Logger LOG = LoggerFactory.getLogger(ConsoleEmailSender.class);

    @PostConstruct
    void avisar() {
        LOG.warn("Perfil dev: o link de redefinição de senha é escrito aqui, nenhum e-mail é enviado.");
    }

    @Override
    public void enviarLinkRedefinicao(Long usuarioId, String destinatario, String link) {
        LOG.info("Link de redefinição de senha da conta {}: {}", usuarioId, link);
    }
}
