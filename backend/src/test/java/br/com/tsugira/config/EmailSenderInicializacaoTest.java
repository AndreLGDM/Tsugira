package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import br.com.tsugira.Inicializacao;
import br.com.tsugira.service.ConsoleEmailSender;
import br.com.tsugira.service.SmtpEmailSender;

/** Qual remetente existe em cada perfil, a configuração do SMTP e o executor do envio (RS-36, RS-42; ADR-029). */
@ExtendWith(OutputCaptureExtension.class)
class EmailSenderInicializacaoTest {

    @Test
    @DisplayName("RS-42: no perfil padrão, o envio é por SMTP e o remetente do console não existe")
    void perfilPadrao_deveTerSoOSmtp() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of())) {
            assertThat(app.getBeansOfType(SmtpEmailSender.class)).hasSize(1);
            assertThat(app.getBeansOfType(ConsoleEmailSender.class)).isEmpty();
        }
    }

    @Test
    @DisplayName("RS-42: no perfil dev, o envio é pelo console")
    void perfilDev_deveTerSoOConsole() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("spring.profiles.active", "dev"))) {
            assertThat(app.getBeansOfType(ConsoleEmailSender.class)).hasSize(1);
            assertThat(app.getBeansOfType(SmtpEmailSender.class)).isEmpty();
        }
    }

    @Test
    @DisplayName("RS-42: a configuração de SMTP exige TLS e autenticação")
    void smtpConfigurado_deveExigirTlsEAutenticacao() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of(
                "SMTP_HOST", "smtp.exemplo.com",
                "SMTP_PORT", "587",
                "SMTP_USER", "envio@exemplo.com",
                "SMTP_PASSWORD", "segredo-ficticio-de-teste",
                "EMAIL_REMETENTE", "nao-responda@exemplo.com"))) {
            JavaMailSenderImpl remetente = app.getBean(JavaMailSenderImpl.class);
            assertThat(remetente.getHost()).isEqualTo("smtp.exemplo.com");
            assertThat(remetente.getJavaMailProperties())
                    .containsEntry("mail.smtp.auth", "true")
                    .containsEntry("mail.smtp.starttls.enable", "true")
                    .containsEntry("mail.smtp.starttls.required", "true");
        }
    }

    @Test
    @DisplayName("RS-42: sem configuração de SMTP, o backend inicia e não envia")
    void semSmtp_deveIniciarENaoEnviar(CapturedOutput saida) {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("SMTP_HOST", ""))) {
            SmtpEmailSender smtp = app.getBean(SmtpEmailSender.class);

            assertThatCode(() -> smtp.enviarLinkRedefinicao(7L, "maria@exemplo.com",
                    "http://localhost:5173/nova-senha#token=" + "A".repeat(43))).doesNotThrowAnyException();
            assertThat(saida.getAll()).doesNotContain("maria@exemplo.com", "#token=");
        }
    }

    @Test
    @DisplayName("RS-36: o executor do trabalho assíncrono tem fila de capacidade fixa e descarta o excedente")
    void executor_deveTerFilaFixa_eDescartarOExcedente() throws Exception {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of())) {
            ThreadPoolTaskExecutor executor = app.getBean(ThreadPoolTaskExecutor.class);
            assertThat(executor.getCorePoolSize()).isEqualTo(2);
            assertThat(executor.getMaxPoolSize()).isEqualTo(2);
            assertThat(executor.getThreadPoolExecutor().getQueue().remainingCapacity()).isEqualTo(100);

            CountDownLatch trava = new CountDownLatch(1);
            List<Runnable> tarefas = new ArrayList<>();
            for (int i = 0; i < 2 + 100 + 5; i++) {
                tarefas.add(() -> {
                    try {
                        trava.await(10, TimeUnit.SECONDS);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    }
                });
            }
            // as 5 que passam das 2 threads e da fila de 100 são descartadas sem exceção para quem agendou
            assertThatCode(() -> tarefas.forEach(executor::execute)).doesNotThrowAnyException();
            assertThat(executor.getThreadPoolExecutor().getQueue()).hasSize(100);
            trava.countDown();
        }
    }
}
