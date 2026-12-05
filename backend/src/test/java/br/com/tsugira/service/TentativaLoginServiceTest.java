package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.exception.MuitasTentativasException;

@ExtendWith({MockitoExtension.class, OutputCaptureExtension.class})
class TentativaLoginServiceTest {

    private static final String EMAIL = "maria@exemplo.com";

    // RS-04: o tempo vem do relógio injetado
    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(LocalDateTime.of(2026, 12, 1, 10, 0));

    @InjectMocks
    private TentativaLoginService service;

    private void falhar(String email, int vezes) {
        for (int i = 0; i < vezes; i++) {
            service.tentar(email, () -> false);
        }
    }

    // conferência certa libera a reserva sem zerar (ADR-027): sondar assim não muda a contagem
    private boolean bloqueado(String email) {
        AtomicBoolean conferiu = new AtomicBoolean();
        try {
            service.tentar(email, () -> {
                conferiu.set(true);
                return true;
            });
            return false;
        } catch (MuitasTentativasException e) {
            assertThat(conferiu).as("429 não executa a conferência").isFalse();
            return true;
        }
    }

    private static void aguardar(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

    @Test
    @DisplayName("RS-04: bloqueia na quinta falha e libera depois de 15 minutos (relógio fixo)")
    void tentar_deveBloquearNaQuinta_eLiberarDepoisDe15Minutos() {
        falhar(EMAIL, 4);
        assertThat(bloqueado(EMAIL)).isFalse();

        relogio.avancar(Duration.ofMinutes(10));
        falhar(EMAIL, 1);
        assertThat(bloqueado(EMAIL)).isTrue();

        relogio.avancar(Duration.ofMinutes(14).plusSeconds(59));
        assertThat(bloqueado(EMAIL)).isTrue();

        relogio.avancar(Duration.ofSeconds(1));
        assertThat(bloqueado(EMAIL)).isFalse();
    }

    @Test
    @DisplayName("RF-04 / CA-6, RS-04: e-mail bloqueado recebe MuitasTentativasException sem executar a conferência, mesmo com a senha certa")
    void tentar_deveRecusarSemConferir_quandoBloqueado() {
        falhar(EMAIL, 5);
        AtomicBoolean conferiu = new AtomicBoolean();

        assertThrows(MuitasTentativasException.class, () -> service.tentar(EMAIL, () -> {
            conferiu.set(true);
            return true;
        }));

        assertThat(conferiu).isFalse();
    }

    @Test
    @DisplayName("RS-04: tentar devolve o resultado da conferência")
    void tentar_deveDevolverResultadoDaConferencia() {
        assertThat(service.tentar(EMAIL, () -> true)).isTrue();
        assertThat(service.tentar(EMAIL, () -> false)).isFalse();
    }

    @Test
    @DisplayName("RS-04: com 4 falhas e uma tentativa em andamento, a próxima recebe 429")
    void tentar_deveRecusar_quandoFalhasMaisEmAndamentoSomam5() {
        falhar(EMAIL, 4);
        AtomicBoolean segundaConferiu = new AtomicBoolean();

        boolean resultado = service.tentar(EMAIL, () -> {
            assertThrows(MuitasTentativasException.class, () -> service.tentar(EMAIL, () -> {
                segundaConferiu.set(true);
                return true;
            }));
            return true;
        });

        assertThat(resultado).isTrue();
        assertThat(segundaConferiu).isFalse();
    }

    @Test
    @DisplayName("RS-04: janela vencida sem bloqueio recomeça a contagem")
    void tentar_deveRecomecarContagem_quandoJanelaVence() {
        falhar(EMAIL, 4);
        relogio.avancar(Duration.ofMinutes(15).plusSeconds(1));

        falhar(EMAIL, 4);

        assertThat(bloqueado(EMAIL)).isFalse();
    }

    @Test
    @DisplayName("RS-04: login com sucesso zera a contagem")
    void registrarSucesso_deveZerarContagem() {
        falhar(EMAIL, 4);

        service.registrarSucesso(EMAIL);
        falhar(EMAIL, 4);

        assertThat(bloqueado(EMAIL)).isFalse();
    }

    @Test
    @DisplayName("RS-04: bloqueia também e-mail sem conta")
    void tentar_deveBloquear_mesmoParaEmailSemConta() {
        falhar("ninguem.cadastrado@exemplo.com", 5);

        assertThat(bloqueado("ninguem.cadastrado@exemplo.com")).isTrue();
    }

    @Test
    @DisplayName("RS-04: variação de maiúsculas conta no mesmo e-mail")
    void tentar_deveContarNoMesmoEmail_quandoVariaMaiusculas() {
        falhar("maria@exemplo.com", 2);
        falhar("MARIA@EXEMPLO.COM", 2);
        falhar(" Maria@Exemplo.com ", 1);

        assertThat(bloqueado("maria@exemplo.com")).isTrue();
        assertThat(bloqueado("MARIA@exemplo.com")).isTrue();
    }

    @Test
    @DisplayName("RS-04: conferência certa libera a reserva e não zera a contagem")
    void tentar_deveLiberarSemZerar_quandoConferenciaCerta() {
        falhar(EMAIL, 4);

        assertThat(service.tentar(EMAIL, () -> true)).isTrue();

        // reserva liberada: a quinta tentativa ainda é conferida
        assertThat(service.tentar(EMAIL, () -> false)).isFalse();
        // contagem preservada: 4 falhas + 1 bloqueiam
        assertThat(bloqueado(EMAIL)).isTrue();
    }

    @Test
    @DisplayName("RS-04: exceção inesperada na conferência libera a reserva e não conta falha")
    void tentar_deveLiberarSemContar_quandoConferenciaLancaExcecao() {
        falhar(EMAIL, 4);
        IllegalStateException erro = new IllegalStateException("falha inesperada");

        IllegalStateException lancada = assertThrows(IllegalStateException.class, () -> service.tentar(EMAIL, () -> {
            throw erro;
        }));

        assertThat(lancada).isSameAs(erro);
        // nem falha contada nem reserva presa: a quinta tentativa ainda é conferida
        assertThat(service.tentar(EMAIL, () -> false)).isFalse();
        // e as 4 falhas anteriores continuam contadas
        assertThat(bloqueado(EMAIL)).isTrue();
    }

    @Test
    @DisplayName("RS-04: requisições em paralelo não passam de 5 conferências de senha")
    void tentar_naoDevePassarDe5Conferencias_quandoRequisicoesEmParalelo() throws Exception {
        int pedidos = 20;
        CountDownLatch largada = new CountDownLatch(1);
        CountDownLatch chegaram = new CountDownLatch(pedidos);
        CountDownLatch liberar = new CountDownLatch(1);
        AtomicInteger conferencias = new AtomicInteger();
        AtomicInteger recusas = new AtomicInteger();
        ExecutorService pool = Executors.newFixedThreadPool(pedidos);
        List<Future<?>> resultados = new ArrayList<>();
        try {
            for (int i = 0; i < pedidos; i++) {
                resultados.add(pool.submit(() -> {
                    aguardar(largada);
                    try {
                        service.tentar(EMAIL, () -> {
                            conferencias.incrementAndGet();
                            chegaram.countDown();
                            // segura a conferência aberta, como um BCrypt lento
                            aguardar(liberar);
                            return false;
                        });
                    } catch (MuitasTentativasException e) {
                        recusas.incrementAndGet();
                        chegaram.countDown();
                    }
                    return null;
                }));
            }
            largada.countDown();

            // cada pedido entrou na conferência ou foi recusado; a conferência roda fora da trava
            assertThat(chegaram.await(10, TimeUnit.SECONDS))
                    .as("todos os pedidos chegam à conferência ou ao 429 sem esperar a conferência de outro")
                    .isTrue();
            assertThat(conferencias).hasValue(5);
            assertThat(recusas).hasValue(pedidos - 5);
        } finally {
            liberar.countDown();
            pool.shutdown();
            assertThat(pool.awaitTermination(10, TimeUnit.SECONDS)).isTrue();
        }
        for (Future<?> resultado : resultados) {
            resultado.get();
        }
        // as 5 reservas viraram falhas: o e-mail está bloqueado
        assertThat(bloqueado(EMAIL)).isTrue();
    }

    @Test
    @DisplayName("RS-04: atingido o teto, descarta a entrada mais antiga")
    void tentar_deveDescartarMaisAntiga_quandoAtingeTeto() {
        falhar("antigo@exemplo.com", 4);
        relogio.avancar(Duration.ofSeconds(1));
        falhar("segundo@exemplo.com", 4);
        relogio.avancar(Duration.ofSeconds(1));
        for (int i = 0; i < 9_998; i++) {
            falhar("pessoa" + i + "@exemplo.com", 1);
        }
        // 10 000 e-mails no contador; o próximo é o 10 001º
        falhar("novo@exemplo.com", 1);

        falhar("segundo@exemplo.com", 1);
        assertThat(bloqueado("segundo@exemplo.com")).isTrue();

        falhar("antigo@exemplo.com", 1);
        assertThat(bloqueado("antigo@exemplo.com")).isFalse();
    }

    @Test
    @DisplayName("RS-04: no teto, um bloqueio ativo não é expulso por e-mails novos")
    void tentar_deveManterBloqueio_quandoAtingeTeto() {
        falhar("bloqueado@exemplo.com", 5);
        relogio.avancar(Duration.ofSeconds(1));
        falhar("antigo@exemplo.com", 4);
        relogio.avancar(Duration.ofSeconds(1));
        for (int i = 0; i < 9_998; i++) {
            falhar("pessoa" + i + "@exemplo.com", 1);
        }
        relogio.avancar(Duration.ofSeconds(1));
        // 10 000 e-mails no contador; chega uma enxurrada de e-mails novos
        for (int i = 0; i < 50; i++) {
            falhar("novo" + i + "@exemplo.com", 1);
        }

        assertThat(bloqueado("bloqueado@exemplo.com")).isTrue();
        // a mais antiga não bloqueada é que saiu
        falhar("antigo@exemplo.com", 1);
        assertThat(bloqueado("antigo@exemplo.com")).isFalse();
    }

    @Test
    @DisplayName("RS-04: no teto, com todas as entradas bloqueadas, sai o bloqueio mais antigo")
    void tentar_deveDescartarBloqueioMaisAntigo_quandoTodasBloqueadas() {
        falhar("primeiro@exemplo.com", 5);
        relogio.avancar(Duration.ofSeconds(1));
        falhar("segundo@exemplo.com", 5);
        relogio.avancar(Duration.ofSeconds(1));
        for (int i = 0; i < 9_998; i++) {
            falhar("pessoa" + i + "@exemplo.com", 5);
        }

        falhar("novo@exemplo.com", 1);

        assertThat(bloqueado("primeiro@exemplo.com")).isFalse();
        assertThat(bloqueado("segundo@exemplo.com")).isTrue();
    }

    @Test
    @DisplayName("RS-04: descarta entradas vencidas antes de descartar uma entrada ainda válida")
    void tentar_deveDescartarVencidas_antesDeAtingirTeto() {
        // bloqueado: janela aberta às 10h00 (a mais antiga), bloqueio das 10h14 às 10h29
        falhar("bloqueado@exemplo.com", 1);
        relogio.avancar(Duration.ofMinutes(1));
        for (int i = 0; i < 9_999; i++) {
            falhar("pessoa" + i + "@exemplo.com", 1);
        }
        relogio.avancar(Duration.ofMinutes(13));
        falhar("bloqueado@exemplo.com", 4);
        assertThat(bloqueado("bloqueado@exemplo.com")).isTrue();

        // 10h20: as 9 999 janelas abertas às 10h01 venceram; o bloqueio ainda vale
        relogio.avancar(Duration.ofMinutes(6));
        falhar("novo@exemplo.com", 1);

        assertThat(bloqueado("bloqueado@exemplo.com")).isTrue();
    }

    // ---------- publicação de teste: o bloqueio deixa sinal no log (RS-04, RS-33) ----------

    /** As linhas que a saída ganhou desde o tamanho anterior. */
    private static List<String> linhasNovas(CapturedOutput saida, int tamanhoAnterior) {
        return saida.getAll().substring(tamanhoAnterior).lines().filter(linha -> !linha.isBlank()).toList();
    }

    @Test
    @DisplayName("RS-04, RS-33: o bloqueio escreve uma linha fixa no log, sem o e-mail")
    void tentar_deveEscreverUmaLinhaFixaPorBloqueio_semOEmail(CapturedOutput saida) {
        String email = "Maria.Bloqueio@Exemplo.com";
        falhar(email, 4);
        int antesDaQuinta = saida.getAll().length();

        falhar(email, 1);
        List<String> primeiro = linhasNovas(saida, antesDaQuinta);
        assertThat(primeiro).as("a falha que inicia o bloqueio escreve uma linha").hasSize(1);
        // nível de aviso; o texto da frase é do backend-dev
        assertThat(primeiro.get(0)).contains("WARN");

        int antesDos429 = saida.getAll().length();
        assertThrows(MuitasTentativasException.class, () -> service.tentar(email, () -> true));
        assertThrows(MuitasTentativasException.class, () -> service.tentar(email, () -> false));
        assertThat(linhasNovas(saida, antesDos429)).as("os 429 durante o bloqueio não escrevem nada").isEmpty();

        relogio.avancar(Duration.ofMinutes(15));
        int antesDoSegundo = saida.getAll().length();
        falhar(email, 5);
        List<String> segundo = linhasNovas(saida, antesDoSegundo);
        assertThat(segundo).as("um novo bloqueio do mesmo e-mail escreve a segunda linha").hasSize(1);
        // texto fixo: a mesma linha, a partir do nível (antes dele vêm a data e a hora)
        assertThat(segundo.get(0).substring(segundo.get(0).indexOf("WARN")))
                .isEqualTo(primeiro.get(0).substring(primeiro.get(0).indexOf("WARN")));

        assertThat(saida.getAll()).doesNotContainIgnoringCase(email).doesNotContainIgnoringCase("maria.bloqueio");
    }
}
