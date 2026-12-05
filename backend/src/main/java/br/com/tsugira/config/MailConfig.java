package br.com.tsugira.config;

import java.util.Properties;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSenderImpl;

/**
 * SMTP com TLS e autenticação obrigatórios (RS-42). Só existe com SMTP_HOST preenchido; sem ele o SmtpEmailSender não envia.
 * Em código, e não em spring.mail.*, porque o application.properties dos testes substitui o principal.
 */
@Configuration
public class MailConfig {

    @Bean
    @ConditionalOnExpression("!'${SMTP_HOST:}'.isBlank()")
    public JavaMailSenderImpl javaMailSender(@Value("${SMTP_HOST}") String host, @Value("${SMTP_PORT:587}") int porta,
            @Value("${SMTP_USER}") String usuario, @Value("${SMTP_PASSWORD}") String senha) {
        // RS-27, RS-42: credencial vazia com SMTP_HOST é configuração quebrada; a mensagem nunca mostra o valor
        if (usuario.isBlank()) {
            throw new IllegalStateException("SMTP_USER está ausente ou vazia. Defina SMTP_USER.");
        }
        if (senha.isBlank()) {
            throw new IllegalStateException("SMTP_PASSWORD está ausente ou vazia. Defina SMTP_PASSWORD.");
        }
        JavaMailSenderImpl remetente = new JavaMailSenderImpl();
        remetente.setHost(host);
        remetente.setPort(porta);
        remetente.setUsername(usuario);
        remetente.setPassword(senha);
        Properties propriedades = remetente.getJavaMailProperties();
        propriedades.put("mail.smtp.auth", "true");
        propriedades.put("mail.smtp.starttls.enable", "true");
        propriedades.put("mail.smtp.starttls.required", "true");
        propriedades.put("mail.smtp.ssl.checkserveridentity", "true");
        // RS-42: sem prazo, um servidor que não responde prende a thread de envio
        propriedades.put("mail.smtp.connectiontimeout", "10000");
        propriedades.put("mail.smtp.timeout", "10000");
        propriedades.put("mail.smtp.writetimeout", "10000");
        return remetente;
    }
}
