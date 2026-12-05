package br.com.tsugira.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

/** Nos perfis que não são o dev (RS-42). Sem SMTP configurado, o backend inicia, avisa uma vez e não envia. */
@Component
@Profile("!dev")
public class SmtpEmailSender implements EmailSender {

    private static final Logger LOG = LoggerFactory.getLogger(SmtpEmailSender.class);

    // ADR-041: domínio das contas de demonstração, reservado pela RFC 2606; o link para ele nunca sai
    static final String DOMINIO_RESERVADO = "example.com";

    private final ObjectProvider<JavaMailSender> remetente;
    private final String enderecoDeOrigem;

    public SmtpEmailSender(ObjectProvider<JavaMailSender> remetente, @Value("${EMAIL_REMETENTE:}") String enderecoDeOrigem) {
        this.remetente = remetente;
        this.enderecoDeOrigem = enderecoDeOrigem;
    }

    @PostConstruct
    void avisarSeNaoConfigurado() {
        if (remetente.getIfAvailable() == null) {
            LOG.warn("SMTP_HOST não configurado: nenhum e-mail de redefinição de senha será enviado.");
        }
    }

    @Override
    public void enviarLinkRedefinicao(Long usuarioId, String destinatario, String link) {
        if (destinatario.substring(destinatario.lastIndexOf('@') + 1).equalsIgnoreCase(DOMINIO_RESERVADO)) {
            LOG.info("Link de redefinição da conta {} descartado: domínio reservado da demonstração.", usuarioId);
            return;
        }
        JavaMailSender sender = remetente.getIfAvailable();
        if (sender == null) {
            return;
        }
        SimpleMailMessage mensagem = new SimpleMailMessage();
        if (!enderecoDeOrigem.isBlank()) {
            mensagem.setFrom(enderecoDeOrigem);
        }
        mensagem.setTo(destinatario);
        mensagem.setSubject("Tsugira: crie uma nova senha");
        mensagem.setText("Recebemos um pedido para criar uma nova senha no Tsugira.\n\n"
                + "Abra o link abaixo para criar a sua. Ele vale por 30 minutos e funciona uma única vez.\n" + link + "\n\n"
                + "Se você pediu mais de uma vez, só o link mais recente funciona.\n\n"
                + "Se você não fez esse pedido, ignore esta mensagem: sua senha continua a mesma.\n"
                + "O Tsugira nunca pede sua senha por e-mail.");
        sender.send(mensagem);
    }
}
