package br.com.tsugira.service;

import static br.com.tsugira.ServicoDeSenhasVazadasSimulado.linhas;
import static br.com.tsugira.ServicoDeSenhasVazadasSimulado.prefixo;
import static br.com.tsugira.ServicoDeSenhasVazadasSimulado.sha1;
import static br.com.tsugira.ServicoDeSenhasVazadasSimulado.sufixo;
import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.slf4j.LoggerFactory;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.web.client.RestClient;

import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;

import br.com.tsugira.ServicoDeSenhasVazadasSimulado;
import br.com.tsugira.ServicoDeSenhasVazadasSimulado.Pedido;
import br.com.tsugira.dto.VazamentoSenhaRequest;
import br.com.tsugira.dto.VazamentoSenhaResponse;

/**
 * UC-01, diagrama 3; RS-47. Sem banco: o service é montado num contexto mínimo, só com ele, um
 * RestClient.Builder e a propriedade tsugira.pwned-passwords.url apontando para um servidor local.
 */
@ExtendWith(OutputCaptureExtension.class)
class VazamentoSenhaServiceTest {

    private static final String SENHA_VAZADA = "Senha123@";
    private static final String SENHA_NAO_VAZADA = "Tsugira#2026a";

    private static final Logger RAIZ_DO_LOG = (Logger) LoggerFactory.getLogger(org.slf4j.Logger.ROOT_LOGGER_NAME);

    private ServicoDeSenhasVazadasSimulado servico;
    private Level nivelAnterior;

    @BeforeEach
    void iniciarServicoSimulado() {
        servico = ServicoDeSenhasVazadasSimulado.iniciar();
        // fora do SpringApplication o log não é configurado pelo Boot; aqui fica no nível padrão dele (INFO)
        nivelAnterior = RAIZ_DO_LOG.getLevel();
        RAIZ_DO_LOG.setLevel(Level.INFO);
    }

    @AfterEach
    void pararServicoSimulado() {
        servico.parar();
        RAIZ_DO_LOG.setLevel(nivelAnterior);
    }

    private static VazamentoSenhaResponse consultar(String url, String senha) {
        AtomicReference<VazamentoSenhaResponse> resposta = new AtomicReference<>();
        new ApplicationContextRunner()
                .withBean(RestClient.Builder.class, RestClient::builder)
                .withUserConfiguration(VazamentoSenhaService.class)
                .withPropertyValues("tsugira.pwned-passwords.url=" + url)
                .run(contexto -> resposta.set(contexto.getBean(VazamentoSenhaService.class)
                        .consultarVazamento(new VazamentoSenhaRequest(senha))));
        return resposta.get();
    }

    /** Uma porta local onde nada escuta: a conexão é recusada. */
    private static int portaSemServidor() throws IOException {
        try (ServerSocket socket = new ServerSocket(0, 1, InetAddress.getLoopbackAddress())) {
            return socket.getLocalPort();
        }
    }

    @Test
    @DisplayName("RS-47: a consulta leva só os 5 primeiros caracteres do SHA-1, com preenchimento")
    void consultarVazamento_deveEnviarSoOPrefixoComPreenchimento() {
        consultar(servico.url(), SENHA_VAZADA);

        assertThat(servico.pedidos()).hasSize(1);
        Pedido pedido = servico.pedidos().get(0);
        assertThat(pedido.metodo()).isEqualTo("GET");
        assertThat(pedido.caminho()).isEqualTo("/range/" + prefixo(SENHA_VAZADA));
        assertThat(pedido.consulta()).isNull();
        assertThat(pedido.cabecalho("Add-Padding")).isEqualTo("true");
        assertThat(pedido.corpo()).isEmpty();
        String tudoQueSaiu = pedido.caminho() + pedido.cabecalhos() + pedido.corpo();
        assertThat(tudoQueSaiu).doesNotContain(SENHA_VAZADA, sha1(SENHA_VAZADA), sufixo(SENHA_VAZADA),
                sha1(SENHA_VAZADA).toLowerCase());
    }

    @Test
    @DisplayName("RS-47, RF-01 / CA-19: sufixo encontrado numa linha de contagem maior que 0 responde vazada")
    void consultarVazamento_deveResponderVazada_quandoSufixoEncontrado() {
        servico.responder(200, linhas(sufixo(SENHA_VAZADA) + ":52"));

        assertThat(consultar(servico.url(), SENHA_VAZADA).vazada()).isTrue();
    }

    @Test
    @DisplayName("RS-47, RF-01 / CA-19: sufixo ausente responde não vazada")
    void consultarVazamento_deveResponderNaoVazada_quandoSufixoAusente() {
        servico.responder(200, linhas(sufixo(SENHA_VAZADA) + ":52"));

        assertThat(consultar(servico.url(), SENHA_NAO_VAZADA).vazada()).isFalse();
    }

    @Test
    @DisplayName("RS-47: linha de contagem 0 é preenchimento e não conta como vazada")
    void consultarVazamento_deveResponderNaoVazada_quandoContagemZero() {
        servico.responder(200, linhas(sufixo(SENHA_VAZADA) + ":0"));

        assertThat(consultar(servico.url(), SENHA_VAZADA).vazada()).isFalse();
    }

    @Test
    @DisplayName("RS-47: sem resposta em 2 segundos, responde não vazada em menos de 3 segundos")
    void consultarVazamento_deveResponderNaoVazada_quandoServicoNaoResponde() throws IOException {
        // aceita a conexão (fila do sistema) e nunca responde
        try (ServerSocket mudo = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
            long inicio = System.nanoTime();

            VazamentoSenhaResponse resposta = consultar("http://127.0.0.1:" + mudo.getLocalPort(), SENHA_VAZADA);

            assertThat(Duration.ofNanos(System.nanoTime() - inicio)).isLessThan(Duration.ofSeconds(3));
            assertThat(resposta.vazada()).isFalse();
        }
    }

    @Test
    @DisplayName("RS-47: conexão recusada responde não vazada")
    void consultarVazamento_deveResponderNaoVazada_quandoConexaoRecusada() throws IOException {
        assertThat(consultar("http://127.0.0.1:" + portaSemServidor(), SENHA_VAZADA).vazada()).isFalse();
    }

    @Test
    @DisplayName("RS-47: status diferente de 200 (503) responde não vazada, mesmo com o sufixo no corpo")
    void consultarVazamento_deveResponderNaoVazada_quandoStatus503() {
        servico.responder(503, linhas(sufixo(SENHA_VAZADA) + ":52"));

        assertThat(consultar(servico.url(), SENHA_VAZADA).vazada()).isFalse();
    }

    @Test
    @DisplayName("RS-47: alguma linha fora do formato responde não vazada, mesmo com o sufixo no corpo")
    void consultarVazamento_deveResponderNaoVazada_quandoLinhaForaDoFormato() {
        servico.responder(200, linhas(sufixo(SENHA_VAZADA) + ":52", "<html>servico em manutencao</html>"));

        assertThat(consultar(servico.url(), SENHA_VAZADA).vazada()).isFalse();
    }

    @Test
    @DisplayName("RS-33, RS-47: a falha da consulta não escreve no log a senha, o hash nem o prefixo")
    void consultarVazamento_naoDeveEscreverSenhaHashNemPrefixoNoLog(CapturedOutput saida) throws IOException {
        String senha = "Log#vazada2026v";
        servico.responder(503, linhas(sufixo(senha) + ":7"));
        consultar(servico.url(), senha);
        consultar("http://127.0.0.1:" + portaSemServidor(), senha);

        assertThat(saida.getAll()).doesNotContain(senha, sha1(senha), sha1(senha).toLowerCase(), prefixo(senha),
                sufixo(senha), "/range/");
    }
}
