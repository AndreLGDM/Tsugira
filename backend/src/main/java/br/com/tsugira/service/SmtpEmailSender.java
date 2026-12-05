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
        JavaMailSender sender = remetente.getIfAvailable();
        if (sender == null) {
            return;
        }
        SimpleMailMessage mensagem = new SimpleMailMessage();
        if (!enderecoDeOrigem.isBlank()) {
            mensagem.setFrom(enderecoDeOrigem);
        }
        mensagem.setTo(destinatario);
        mensagem.setSubject("Tsugira: redefinição de senha");
        mensagem.setText("Você pediu para redefinir a senha da sua conta no Tsugira.\n\n"
                + "Abra o link abaixo em até 30 minutos para escolher uma senha nova:\n" + link + "\n\n"
                + "Se não foi você, ignore esta mensagem: a sua senha continua a mesma.");
        sender.send(mensagem);
    }
}
