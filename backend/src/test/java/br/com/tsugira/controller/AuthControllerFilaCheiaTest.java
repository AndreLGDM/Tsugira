package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MvcResult;

import br.com.tsugira.TesteDeIntegracao;

/**
 * O pedido de redefinição com a fila do envio cheia (RS-36) e as linhas de log do descarte e do 429 (RS-42).
 * Executor de teste com 1 thread e fila de 1, nas propriedades spring.task.execution.pool.*. Para não
 * depender de quantas threads e posições o executor tem, o teste ocupa todas com tarefas paradas antes
 * dos pedidos: o pedido seguinte é recusado pela política de rejeição do executor. Contexto próprio.
 */
@ExtendWith(OutputCaptureExtension.class)
@TestPropertySource(properties = {
        "spring.task.execution.pool.core-size=1",
        "spring.task.execution.pool.max-size=1",
        "spring.task.execution.pool.queue-capacity=1"})
class AuthControllerFilaCheiaTest extends TesteDeIntegracao {

    private static final String PEDIDO = "/api/auth/senha/pedido";
    // endereços de documentação (RFC 5737): não podem aparecer no log (RS-33, RS-38)
    private static final String IP_DA_CONEXAO = "203.0.113.7";
    private static final String IP_ENCAMINHADO = "198.51.100.9";

    @Autowired
    private ThreadPoolTaskExecutor taskExecutor;

    private CountDownLatch trava = new CountDownLatch(0);

    @AfterEach
    void liberarOExecutor() {
        trava.countDown();
        remetente.liberar();
    }

    private MvcResult pedir(String email) throws Exception {
        return mvc.perform(post(PEDIDO).with(comTokenCsrf()).with(requisicao -> {
                    requisicao.setRemoteAddr(IP_DA_CONEXAO);
                    return requisicao;
                }).header("X-Forwarded-For", IP_ENCAMINHADO)
                .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("email", email)))).andReturn();
    }

    private static String corpo(MvcResult resultado) throws Exception {
        return resultado.getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    /** Ocupa todas as threads com tarefas paradas e, só depois, todas as posições da fila. */
    private void encherOExecutor() throws Exception {
        trava = new CountDownLatch(1);
        Runnable parada = () -> {
            try {
                trava.await(10, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        };
        for (int i = 0; i < taskExecutor.getMaxPoolSize(); i++) {
            taskExecutor.execute(parada);
        }
        long limite = System.currentTimeMillis() + 5_000;
        while (taskExecutor.getActiveCount() < taskExecutor.getMaxPoolSize() && System.currentTimeMillis() < limite) {
            Thread.sleep(20);
        }
        assertThat(taskExecutor.getActiveCount()).as("threads ocupadas").isEqualTo(taskExecutor.getMaxPoolSize());
        while (taskExecutor.getThreadPoolExecutor().getQueue().remainingCapacity() > 0) {
            taskExecutor.execute(parada);
        }
    }

    /** O que o log ganhou desde a marca. */
    private static String desde(CapturedOutput saida, int marca) {
        return saida.getAll().substring(marca);
    }

    @Test
    @DisplayName("RS-36: com a fila cheia, o pedido responde 202 com o mesmo corpo")
    void pedido_comAFilaCheia_deveResponder202ComOMesmoCorpo(CapturedOutput saida) throws Exception {
        gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "CIDADAO");
        gravarUsuario("Joana Lima", "joana@exemplo.com", "Tsugira#2026a", "CIDADAO");
        MvcResult antesDeEncher = pedir("joana@exemplo.com");
        remetente.proximo();
        encherOExecutor();

        // e-mails diferentes, com e sem conta: todos descartados, com a resposta de sempre
        List<String> emails = List.of("maria@exemplo.com", "ninguem@exemplo.com", "outra.pessoa@exemplo.com");
        for (String email : emails) {
            int marca = saida.getAll().length();
            MvcResult descartado = pedir(email);

            assertThat(descartado.getResponse().getStatus()).isEqualTo(202);
            assertThat(corpo(descartado)).isEqualTo(corpo(antesDeEncher)).isEmpty();
            String linha = desde(saida, marca);
            assertThat(linha).as("linha fixa do descarte").containsIgnoringCase("descartad");
            assertThat(linha).doesNotContain(email);
        }

        trava.countDown();
        // a conta da Maria existe e está ativa: se o pedido dela não tivesse sido descartado, o link chegaria
        remetente.nenhumEnvioEm(Duration.ofMillis(1_000));
        assertThat(saida.getAll()).doesNotContain(emails.toArray(String[]::new));
    }

    @Test
    @DisplayName("RS-42: o descarte por fila cheia e o 429 escrevem uma linha sem e-mail nem IP")
    void descarteE429_devemEscreverUmaLinhaSemEmailNemIp(CapturedOutput saida) throws Exception {
        encherOExecutor();
        int marcaDoDescarte = saida.getAll().length();

        assertThat(pedir("descartada@exemplo.com").getResponse().getStatus()).isEqualTo(202);

        String descarte = desde(saida, marcaDoDescarte);
        assertThat(descarte).as("linha fixa do descarte").containsIgnoringCase("descartad");
        assertThat(descarte.strip().lines().count()).as("uma linha por descarte").isEqualTo(1);
        trava.countDown();

        for (int i = 0; i < 3; i++) {
            assertThat(pedir("rita.alves@exemplo.com").getResponse().getStatus()).isEqualTo(202);
        }
        int marcaDoLimite = saida.getAll().length();

        assertThat(pedir("rita.alves@exemplo.com").getResponse().getStatus()).isEqualTo(429);

        String limite = desde(saida, marcaDoLimite);
        assertThat(limite).as("linha fixa do limite").containsIgnoringCase("limite");
        assertThat(limite.strip().lines().count()).as("uma linha por 429").isEqualTo(1);
        assertThat(saida.getAll()).doesNotContain("descartada@exemplo.com", "rita.alves@exemplo.com",
                IP_DA_CONEXAO, IP_ENCAMINHADO);
    }
}
