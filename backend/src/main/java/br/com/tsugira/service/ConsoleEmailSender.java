package br.com.tsugira.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.util.Set;

import jakarta.annotation.PostConstruct;

/** Só no perfil dev (RS-42): o link vai para o console, com o id da conta; nunca o e-mail nem o nome. */
@Component
@Profile("dev")
public class ConsoleEmailSender implements EmailSender {

    private static final Logger LOG = LoggerFactory.getLogger(ConsoleEmailSender.class);

    private static final Set<String> HOSTS_LOCAIS = Set.of("localhost", "127.0.0.1", "[::1]");

    // ADR-041: o dev escreve links no log; com origem pública, seria o perfil errado na publicação. A mensagem não mostra o valor
    public ConsoleEmailSender(@Value("${FRONTEND_ORIGEM}") String frontendOrigem) {
        if (!HOSTS_LOCAIS.contains(host(frontendOrigem))) {
            throw new IllegalStateException("Perfil dev ativo com FRONTEND_ORIGEM fora do localhost. "
                    + "O perfil dev escreve os links de redefinição no log: use-o só na sua máquina ou confira FRONTEND_ORIGEM.");
        }
    }

    private static String host(String origem) {
        try {
            return String.valueOf(URI.create(origem.trim()).getHost()).toLowerCase();
        } catch (IllegalArgumentException e) {
            return "";
        }
    }

    @PostConstruct
    void avisar() {
        LOG.warn("Perfil dev: o link de redefinição de senha é escrito aqui, nenhum e-mail é enviado.");
    }

    @Override
    public void enviarLinkRedefinicao(Long usuarioId, String destinatario, String link) {
        LOG.info("Link de redefinição de senha da conta {}: {}", usuarioId, link);
    }
}
