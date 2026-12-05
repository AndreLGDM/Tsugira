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
    @DisplayName("RS-38: dois pedidos para a vítima, uma inundação de e-mails diferentes e mais pedidos dela não passam de 3 na hora")
    void registrarPedido_inundacaoEntrePedidosDaVitima_naoDevePassarDoLimiteDela() {
        int aceitosDaVitima = pedirContando(EMAIL, 2);
        for (int i = 0; i < 40_000; i++) {
            pedirContando("pessoa" + i + "@exemplo.com", 1);
        }
        aceitosDaVitima += pedirContando(EMAIL, 2);

        assertThat(aceitosDaVitima).isLessThanOrEqualTo(3);
    }

    // dividir o contador com outro e-mail só deixa o limite mais rígido: aqui a recusa só não é contada
    private int pedirContando(String email, int vezes) {
        int aceitos = 0;
        for (int i = 0; i < vezes; i++) {
            try {
                service.registrarPedido(email);
                aceitos++;
            } catch (MuitasTentativasException recusado) {
                // não conta
            }
        }
        return aceitos;
    }

    @Test
    @DisplayName("RS-33, RS-38: o 429 não escreve o e-mail no log")
    void registrarPedido_naoDeveEscreverOEmailNoLog(CapturedOutput saida) {
        pedir(EMAIL, 3);

        assertThrows(MuitasTentativasException.class, () -> service.registrarPedido(EMAIL));

        assertThat(saida.getAll()).doesNotContain(EMAIL, "maria");
    }
}
