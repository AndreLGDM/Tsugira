package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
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

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = { "https://tsugira.exemplo.org", "http://192.168.0.10:5173", "nao-e-endereco" })
    @DisplayName("RS-42: no perfil dev, com FRONTEND_ORIGEM fora do localhost, o backend não inicia")
    void perfilDev_deveImpedirInicio_comOrigemForaDoLocalhost(String origem, CapturedOutput saida) {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(Map.of("spring.profiles.active", "dev",
                "FRONTEND_ORIGEM", origem)).close());

        assertThat(erro).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("FRONTEND_ORIGEM").doesNotContain(origem);
    }

    @Test
    @DisplayName("RS-42: no perfil dev, com FRONTEND_ORIGEM em 127.0.0.1, o backend inicia")
    void perfilDev_deveIniciar_comOrigemEm127() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("spring.profiles.active", "dev",
                "FRONTEND_ORIGEM", "http://127.0.0.1:5173"))) {
            assertThat(app.getBeansOfType(ConsoleEmailSender.class)).hasSize(1);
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
                    .containsEntry("mail.smtp.starttls.required", "true")
                    // o certificado do servidor é validado, inclusive o nome (RS-42)
                    .containsEntry("mail.smtp.ssl.checkserveridentity", "true")
                    .doesNotContainKey("mail.smtp.ssl.trust")
                    .doesNotContainKey("mail.debug");
        }
    }

    static Stream<Arguments> credenciaisDeSmtpFaltando() {
        return Stream.of(
                Arguments.of("sem SMTP_USER nem SMTP_PASSWORD", Map.of(), List.of("SMTP_USER", "SMTP_PASSWORD")),
                Arguments.of("sem SMTP_PASSWORD", Map.of("SMTP_USER", "envio@exemplo.com"), List.of("SMTP_PASSWORD")),
                Arguments.of("sem SMTP_USER", Map.of("SMTP_PASSWORD", "segredo-ficticio-de-teste"), List.of("SMTP_USER")));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("credenciaisDeSmtpFaltando")
    @DisplayName("RS-27, RS-42: com SMTP_HOST e sem a credencial do SMTP, o backend não inicia e não mostra o valor")
    void smtpSemCredencial_deveImpedirInicio(String caso, Map<String, String> credencial, List<String> quaisPodemFaltar) {
        Map<String, String> variaveis = new HashMap<>(Map.of("SMTP_HOST", "smtp.exemplo.com", "SMTP_PORT", "587",
                "EMAIL_REMETENTE", "nao-responda@exemplo.com"));
        // vazias por padrão: sem isso o valor do .env local ou do ambiente supre a credencial que o caso tira
        variaveis.put("SMTP_USER", "");
        variaveis.put("SMTP_PASSWORD", "");
        variaveis.putAll(credencial);

        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(variaveis).close());

        assertThat(erro).as("o backend não deveria iniciar %s", caso).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).containsAnyOf(quaisPodemFaltar.toArray(String[]::new))
                .doesNotContain("segredo-ficticio-de-teste");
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

    @Test
    @DisplayName("RS-42: a configuração de SMTP tem prazo de 10 segundos para conectar, ler e escrever")
    void smtpConfigurado_deveTerPrazoDe10Segundos() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of(
                "SMTP_HOST", "smtp.exemplo.com",
                "SMTP_PORT", "587",
                "SMTP_USER", "envio@exemplo.com",
                "SMTP_PASSWORD", "segredo-ficticio-de-teste",
                "EMAIL_REMETENTE", "nao-responda@exemplo.com"))) {
            var propriedades = app.getBean(JavaMailSenderImpl.class).getJavaMailProperties();
            for (String prazo : List.of("mail.smtp.connectiontimeout", "mail.smtp.timeout", "mail.smtp.writetimeout")) {
                assertThat(String.valueOf(propriedades.get(prazo))).as(prazo).isEqualTo("10000");
            }
        }
    }
}
