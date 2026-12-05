package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MvcResult;

import br.com.tsugira.TesteDeIntegracao;

/**
 * O pedido de redefinição com a fila do envio cheia (RS-36): executor de teste com 1 thread e fila de 1,
 * nas propriedades spring.task.execution.pool.* (05-arquitetura.md, "Configuração"). Contexto próprio.
 */
@TestPropertySource(properties = {
        "spring.task.execution.pool.core-size=1",
        "spring.task.execution.pool.max-size=1",
        "spring.task.execution.pool.queue-capacity=1"})
class AuthControllerFilaCheiaTest extends TesteDeIntegracao {

    @Test
    @DisplayName("RS-36: com a fila cheia, o pedido responde 202 com o mesmo corpo")
    void pedido_comAFilaCheia_deveResponder202ComOMesmoCorpo() throws Exception {
        gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "CIDADAO");
        remetente.parar();
        List<MvcResult> respostas = new ArrayList<>();

        // o primeiro ocupa a thread (parado no remetente), o segundo ocupa a fila e o terceiro é descartado
        for (int i = 0; i < 3; i++) {
            respostas.add(mvc.perform(post("/api/auth/senha/pedido").with(comTokenCsrf())
                    .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("email", "maria@exemplo.com")))).andReturn());
        }

        for (MvcResult resposta : respostas) {
            assertThat(resposta.getResponse().getStatus()).isEqualTo(202);
            assertThat(resposta.getResponse().getContentAsString(StandardCharsets.UTF_8)).isEmpty();
        }
        remetente.liberar();
        remetente.proximo();
        remetente.proximo();
        remetente.nenhumEnvioEm(Duration.ofMillis(800));
    }
}
