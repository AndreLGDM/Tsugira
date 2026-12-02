package br.com.tsugira.service;

import static br.com.tsugira.ServicoDeSenhasVazadasSimulado.linhas;
import static br.com.tsugira.ServicoDeSenhasVazadasSimulado.prefixo;
import static br.com.tsugira.ServicoDeSenhasVazadasSimulado.sha1;
import static br.com.tsugira.ServicoDeSenhasVazadasSimulado.sufixo;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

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
import br.com.tsugira.exception.ConsultaDeVazamentoIndisponivelException;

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

    /** Nos quatro casos de falha, a exceção vem sem mensagem e sem causa: nada do motivo, do status nem do endereço. */
    private static void assertIndisponivel(Throwable falha) {
        assertThat(falha).isInstanceOf(ConsultaDeVazamentoIndisponivelException.class).hasNoCause();
        assertThat(falha.getMessage()).isNull();
    }

    @Test
    @DisplayName("RS-47: sem resposta em 2 segundos, lança ConsultaDeVazamentoIndisponivelException em menos de 3 segundos")
    void consultarVazamento_deveLancarIndisponivel_quandoServicoNaoResponde() throws IOException {
        // aceita a conexão (fila do sistema) e nunca responde
        try (ServerSocket mudo = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
            long inicio = System.nanoTime();

            Throwable falha = catchThrowable(() -> consultar("http://127.0.0.1:" + mudo.getLocalPort(), SENHA_VAZADA));

            assertThat(Duration.ofNanos(System.nanoTime() - inicio)).isLessThan(Duration.ofSeconds(3));
            assertIndisponivel(falha);
        }
    }

    @Test
    @DisplayName("RS-47: conexão recusada lança ConsultaDeVazamentoIndisponivelException")
    void consultarVazamento_deveLancarIndisponivel_quandoConexaoRecusada() throws IOException {
        String url = "http://127.0.0.1:" + portaSemServidor();

        assertIndisponivel(catchThrowable(() -> consultar(url, SENHA_VAZADA)));
    }

    @Test
    @DisplayName("RS-47: status diferente de 200 (503) lança ConsultaDeVazamentoIndisponivelException, mesmo com o sufixo no corpo")
    void consultarVazamento_deveLancarIndisponivel_quandoStatus503() {
        servico.responder(503, linhas(sufixo(SENHA_VAZADA) + ":52"));

        assertIndisponivel(catchThrowable(() -> consultar(servico.url(), SENHA_VAZADA)));
    }

    @Test
    @DisplayName("RS-47: alguma linha fora do formato lança ConsultaDeVazamentoIndisponivelException, mesmo com o sufixo no corpo")
    void consultarVazamento_deveLancarIndisponivel_quandoLinhaForaDoFormato() {
        servico.responder(200, linhas(sufixo(SENHA_VAZADA) + ":52", "<html>servico em manutencao</html>"));

        assertIndisponivel(catchThrowable(() -> consultar(servico.url(), SENHA_VAZADA)));
    }

    @Test
    @DisplayName("RS-47: 200 com corpo vazio lança ConsultaDeVazamentoIndisponivelException")
    void consultarVazamento_deveLancarIndisponivel_quandoCorpoVazio() {
        servico.responder(200, ""); // com Add-Padding: true, o serviço real nunca responde sem linhas

        assertIndisponivel(catchThrowable(() -> consultar(servico.url(), SENHA_NAO_VAZADA)));
    }

    @Test
    @DisplayName("RS-47: contagem de até 18 dígitos é válida; de 19 ou mais, a linha está fora do formato e lança ConsultaDeVazamentoIndisponivelException")
    void consultarVazamento_deveLancarIndisponivel_quandoContagemPassaDe18Digitos() {
        servico.responder(200, linhas(sufixo(SENHA_VAZADA) + ":" + "9".repeat(18)));
        assertThat(consultar(servico.url(), SENHA_VAZADA).vazada()).isTrue();

        servico.responder(200, linhas(sufixo(SENHA_VAZADA) + ":" + "9".repeat(20)));
        assertIndisponivel(catchThrowable(() -> consultar(servico.url(), SENHA_VAZADA)));
    }

    @Test
    @DisplayName("RS-33, RS-47: a falha da consulta não escreve no log a senha, o hash nem o prefixo")
    void consultarVazamento_naoDeveEscreverSenhaHashNemPrefixoNoLog(CapturedOutput saida) throws IOException {
        String senha = "Log#vazada2026v";
        String recusada = "http://127.0.0.1:" + portaSemServidor();
        try (ServerSocket mudo = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
            String semResposta = "http://127.0.0.1:" + mudo.getLocalPort();

            // os quatro casos de falha: status 503, linha fora do formato, conexão recusada e sem resposta
            servico.responder(503, linhas(sufixo(senha) + ":7"));
            assertIndisponivel(catchThrowable(() -> consultar(servico.url(), senha)));
            servico.responder(200, linhas(sufixo(senha) + ":7", "fora do formato"));
            assertIndisponivel(catchThrowable(() -> consultar(servico.url(), senha)));
            assertIndisponivel(catchThrowable(() -> consultar(recusada, senha)));
            assertIndisponivel(catchThrowable(() -> consultar(semResposta, senha)));

            assertThat(saida.getAll()).doesNotContain(senha, sha1(senha), sha1(senha).toLowerCase(), prefixo(senha),
                    sufixo(senha), "/range/", servico.url(), recusada, semResposta);
        }
    }
}
