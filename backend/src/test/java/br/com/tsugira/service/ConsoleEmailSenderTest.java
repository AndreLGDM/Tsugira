package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.BeanUtils;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

/** O remetente do perfil dev (RS-42, ADR-029): o link e o id vão para o console, o e-mail não. */
@ExtendWith(OutputCaptureExtension.class)
class ConsoleEmailSenderTest {

    @Test
    @DisplayName("RS-42: o remetente do console escreve o link e não escreve o e-mail")
    void enviarLinkRedefinicao_deveEscreverOLinkEOId_eNaoOEmail(CapturedOutput saida) {
        // classes.md não dá dependências ao ConsoleEmailSender: o construtor sem argumentos
        ConsoleEmailSender remetente = BeanUtils.instantiateClass(ConsoleEmailSender.class);
        String link = "http://localhost:5173/nova-senha#token=" + "Ab1-_".repeat(8) + "Ab1";

        remetente.enviarLinkRedefinicao(4242L, "maria@exemplo.com", link);

        assertThat(saida.getAll()).contains(link).contains("4242").doesNotContain("maria@exemplo.com", "maria");
    }
}
