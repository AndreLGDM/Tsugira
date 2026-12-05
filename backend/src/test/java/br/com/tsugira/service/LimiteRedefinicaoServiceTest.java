package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.LocalDateTime;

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

/** Limite de pedidos de redefinição, só por e-mail (UC-36, RS-38, ADR-040), sem banco. */
@ExtendWith({MockitoExtension.class, OutputCaptureExtension.class})
class LimiteRedefinicaoServiceTest {

    private static final String EMAIL = "maria@exemplo.com";
    private static final String MENSAGEM = "Muitos pedidos. Aguarde até 1 hora e tente de novo.";

    // RS-38: janelas fixas de 60 minutos pelo relógio injetado
    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(LocalDateTime.of(2026, 12, 1, 10, 0));

    @InjectMocks
    private LimiteRedefinicaoService service;

    private void pedir(String email, int vezes) {
        for (int i = 0; i < vezes; i++) {
            service.registrarPedido(email);
        }
    }

    @Test
    @DisplayName("RS-38: o quarto pedido para o mesmo e-mail em 60 minutos é recusado e o limite acaba com a janela")
    void registrarPedido_deveRecusarOQuarto_eLiberarDepoisDaJanela() {
        pedir(EMAIL, 3);

        MuitasTentativasException erro = assertThrows(MuitasTentativasException.class, () -> service.registrarPedido(EMAIL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM);
        relogio.avancar(Duration.ofMinutes(61));
        assertThatCode(() -> pedir(EMAIL, 3)).doesNotThrowAnyException();
        assertThrows(MuitasTentativasException.class, () -> service.registrarPedido(EMAIL));
    }

    @Test
    @DisplayName("RS-38: o limite por e-mail vale igual para e-mail sem conta, e um e-mail não conta no outro")
    void registrarPedido_deveContarCadaEmailSeparado_comOuSemConta() {
        pedir("ninguem@exemplo.com", 3);

        assertThrows(MuitasTentativasException.class, () -> service.registrarPedido("ninguem@exemplo.com"));
        assertThatCode(() -> pedir(EMAIL, 3)).doesNotThrowAnyException();
    }

    @Test
    @DisplayName("RS-38: variação de maiúsculas e espaços nas pontas contam no mesmo e-mail")
    void registrarPedido_deveNormalizarOEmail() {
        service.registrarPedido(" Maria@Exemplo.com ");
        service.registrarPedido("MARIA@EXEMPLO.COM");
        service.registrarPedido(EMAIL);

        assertThrows(MuitasTentativasException.class, () -> service.registrarPedido("maria@exemplo.com  "));
    }

    @Test
    @DisplayName("RS-38, RS-36: e-mail com mais de 254 caracteres não entra no contador")
    void registrarPedido_naoDeveContar_quandoEmailAcimaDe254() {
        String longo = "a".repeat(243) + "@exemplo.com";

        assertThat(longo).hasSize(255);
        assertThatCode(() -> pedir(longo, 10)).doesNotThrowAnyException();
    }

    @Test
    @DisplayName("RS-38: com o mapa cheio, sai uma janela abaixo do limite, o e-mail novo entra e a vítima continua bloqueada")
    void registrarPedido_comOMapaCheio_deveTirarSoJanelaAbaixoDoLimite_eManterAVitimaBloqueada() {
        // a vítima mais 9 999 e-mails diferentes, com um pedido cada, enchem o teto de 10 000 janelas em vigor
        pedir(EMAIL, 3);
        relogio.avancar(Duration.ofMinutes(1));
        for (int i = 0; i < 9_999; i++) {
            service.registrarPedido("pessoa" + i + "@exemplo.com");
        }

        // inundar o mapa não bloqueia quem pede pela primeira vez
        assertThatCode(() -> service.registrarPedido("novo@exemplo.com")).doesNotThrowAnyException();
        // nem tira a janela que já chegou ao limite: a vítima continua bloqueada no quarto pedido
        assertThrows(MuitasTentativasException.class, () -> service.registrarPedido(EMAIL));
    }

    @Test
    @DisplayName("RS-38, RS-33: com o mapa cheio só de janelas no limite, o e-mail novo recebe 429 sem ir para o log")
    void registrarPedido_comOMapaCheioDeJanelasNoLimite_deveRecusarOEmailNovo(CapturedOutput saida) {
        for (int i = 0; i < 10_000; i++) {
            pedir("pessoa" + i + "@exemplo.com", 3);
        }

        MuitasTentativasException erro = assertThrows(MuitasTentativasException.class,
                () -> service.registrarPedido("novo@exemplo.com"));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM);
        assertThat(saida.getAll()).doesNotContain("novo@exemplo.com");
    }

    @Test
    @DisplayName("RS-38: com o mapa cheio e janelas vencidas, as vencidas saem e o e-mail novo entra")
    void registrarPedido_comOMapaCheioEJanelasVencidas_deveAceitarOEmailNovo() {
        for (int i = 0; i < 10_000; i++) {
            service.registrarPedido("pessoa" + i + "@exemplo.com");
        }
        relogio.avancar(Duration.ofMinutes(61));

        assertThatCode(() -> pedir("novo@exemplo.com", 3)).doesNotThrowAnyException();
        assertThrows(MuitasTentativasException.class, () -> service.registrarPedido("novo@exemplo.com"));
    }

    @Test
    @DisplayName("RS-38: as janelas vencidas saem antes da mais antiga em vigor")
    void registrarPedido_deveDescartarAsVencidasPrimeiro() {
        pedir("antiga@exemplo.com", 1);
        relogio.avancar(Duration.ofMinutes(61));
        pedir(EMAIL, 3);
        for (int i = 0; i < 9_999; i++) {
            service.registrarPedido("pessoa" + i + "@exemplo.com");
        }

        // com a vencida descartada, a de maria continua em vigor e o quarto pedido dela é recusado
        assertThrows(MuitasTentativasException.class, () -> service.registrarPedido(EMAIL));
    }

    @Test
    @DisplayName("RS-33, RS-38: o 429 não escreve o e-mail no log")
    void registrarPedido_naoDeveEscreverOEmailNoLog(CapturedOutput saida) {
        pedir(EMAIL, 3);

        assertThrows(MuitasTentativasException.class, () -> service.registrarPedido(EMAIL));

        assertThat(saida.getAll()).doesNotContain(EMAIL, "maria");
    }
}
