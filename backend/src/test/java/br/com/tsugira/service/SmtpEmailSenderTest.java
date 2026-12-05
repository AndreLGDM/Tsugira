package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import jakarta.mail.internet.MimeMessage;

/** A mensagem que o SmtpEmailSender monta (RS-41; UC-36). O JavaMailSender é simulado: nada é enviado. */
@ExtendWith(OutputCaptureExtension.class)
class SmtpEmailSenderTest {

    private static final String DESTINATARIO = "maria@exemplo.com";
    private static final String LINK = "http://localhost:5173/nova-senha#token=" + "Ab1_".repeat(10) + "xyz";

    @Test
    @DisplayName("RS-41: o e-mail leva só o texto fixo e o link")
    void enviarLinkRedefinicao_deveMontarTextoPuroFixo_paraUmUnicoDestinatario() {
        JavaMailSender javaMailSender = mock(JavaMailSender.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> provedor = mock(ObjectProvider.class);
        when(provedor.getIfAvailable()).thenReturn(javaMailSender);
        SmtpEmailSender remetente = new SmtpEmailSender(provedor, "nao-responda@exemplo.com");

        remetente.enviarLinkRedefinicao(42L, DESTINATARIO, LINK);

        // texto puro: SimpleMailMessage, nunca MimeMessage (que levaria HTML)
        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(javaMailSender).send(captor.capture());
        verify(javaMailSender, never()).send(any(MimeMessage.class));
        SimpleMailMessage mensagem = captor.getValue();
        assertThat(mensagem.getTo()).containsExactly(DESTINATARIO);
        assertThat(mensagem.getCc()).isNullOrEmpty();
        assertThat(mensagem.getBcc()).isNullOrEmpty();
        assertThat(mensagem.getSubject()).isEqualTo("Tsugira: crie uma nova senha");
        assertThat(mensagem.getText())
                .contains(LINK)
                .contains("30 minutos")
                .contains("funciona uma única vez")
                .contains("só o link mais recente funciona")
                .contains("ignore esta mensagem")
                .contains("O Tsugira nunca pede sua senha por e-mail")
                // nada sobre a conta: nem o e-mail, nem o id, nem nome, data de nascimento ou perfil
                .doesNotContain(DESTINATARIO, "42", "Maria", "1990", "CIDADAO", "<");
    }

    @Test
    @DisplayName("RS-42: o link para o domínio reservado example.com é descartado sem tentar enviar")
    void enviarLinkRedefinicao_deveDescartar_quandoDestinatarioNoDominioReservado(CapturedOutput saida) {
        JavaMailSender javaMailSender = mock(JavaMailSender.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> provedor = mock(ObjectProvider.class);
        when(provedor.getIfAvailable()).thenReturn(javaMailSender);
        SmtpEmailSender remetente = new SmtpEmailSender(provedor, "nao-responda@exemplo.com");

        // ADR-041: domínio das contas de demonstração, sem diferença de maiúsculas
        remetente.enviarLinkRedefinicao(77L, "MARINA.demo@Example.com", LINK);

        verify(javaMailSender, never()).send(any(SimpleMailMessage.class));
        verify(provedor, never()).getIfAvailable();
        assertThat(saida.getAll()).contains("77").doesNotContain("MARINA.demo@Example.com", "marina", LINK);
    }
}
