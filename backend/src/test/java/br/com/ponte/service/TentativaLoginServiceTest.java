package br.com.ponte.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.LocalDateTime;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import br.com.ponte.RelogioAjustavel;

@ExtendWith(MockitoExtension.class)
class TentativaLoginServiceTest {

    private static final String EMAIL = "maria@exemplo.com";

    // RS-04: o tempo vem do relógio injetado
    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(LocalDateTime.of(2026, 12, 1, 10, 0));

    @InjectMocks
    private TentativaLoginService service;

    private void falhar(String email, int vezes) {
        for (int i = 0; i < vezes; i++) {
            service.registrarFalha(email);
        }
    }

    @Test
    @DisplayName("RS-04: bloqueia na quinta falha e libera depois de 15 minutos (relógio fixo)")
    void registrarFalha_deveBloquearNaQuinta_eLiberarDepoisDe15Minutos() {
        falhar(EMAIL, 4);
        assertThat(service.estaBloqueado(EMAIL)).isFalse();

        relogio.avancar(Duration.ofMinutes(10));
        service.registrarFalha(EMAIL);
        assertThat(service.estaBloqueado(EMAIL)).isTrue();

        relogio.avancar(Duration.ofMinutes(14).plusSeconds(59));
        assertThat(service.estaBloqueado(EMAIL)).isTrue();

        relogio.avancar(Duration.ofSeconds(1));
        assertThat(service.estaBloqueado(EMAIL)).isFalse();
    }

    @Test
    @DisplayName("RS-04: janela vencida sem bloqueio recomeça a contagem")
    void registrarFalha_deveRecomecarContagem_quandoJanelaVence() {
        falhar(EMAIL, 4);
        relogio.avancar(Duration.ofMinutes(15).plusSeconds(1));

        falhar(EMAIL, 4);

        assertThat(service.estaBloqueado(EMAIL)).isFalse();
    }

    @Test
    @DisplayName("RS-04: login com sucesso zera a contagem")
    void registrarSucesso_deveZerarContagem() {
        falhar(EMAIL, 4);

        service.registrarSucesso(EMAIL);
        falhar(EMAIL, 4);

        assertThat(service.estaBloqueado(EMAIL)).isFalse();
    }

    @Test
    @DisplayName("RS-04: bloqueia também e-mail sem conta")
    void registrarFalha_deveBloquear_mesmoParaEmailSemConta() {
        falhar("ninguem.cadastrado@exemplo.com", 5);

        assertThat(service.estaBloqueado("ninguem.cadastrado@exemplo.com")).isTrue();
    }

    @Test
    @DisplayName("RS-04: variação de maiúsculas conta no mesmo e-mail")
    void registrarFalha_deveContarNoMesmoEmail_quandoVariaMaiusculas() {
        falhar("maria@exemplo.com", 2);
        falhar("MARIA@EXEMPLO.COM", 2);
        service.registrarFalha(" Maria@Exemplo.com ");

        assertThat(service.estaBloqueado("maria@exemplo.com")).isTrue();
        assertThat(service.estaBloqueado("MARIA@exemplo.com")).isTrue();
    }

    @Test
    @DisplayName("RS-04: atingido o teto, descarta a entrada mais antiga")
    void registrarFalha_deveDescartarMaisAntiga_quandoAtingeTeto() {
        falhar("antigo@exemplo.com", 4);
        relogio.avancar(Duration.ofSeconds(1));
        falhar("segundo@exemplo.com", 4);
        relogio.avancar(Duration.ofSeconds(1));
        for (int i = 0; i < 9_998; i++) {
            service.registrarFalha("pessoa" + i + "@exemplo.com");
        }
        // 10 000 e-mails no contador; o próximo é o 10 001º
        service.registrarFalha("novo@exemplo.com");

        service.registrarFalha("segundo@exemplo.com");
        assertThat(service.estaBloqueado("segundo@exemplo.com")).isTrue();

        service.registrarFalha("antigo@exemplo.com");
        assertThat(service.estaBloqueado("antigo@exemplo.com")).isFalse();
    }

    @Test
    @DisplayName("RS-04: descarta entradas vencidas antes de descartar uma entrada ainda válida")
    void registrarFalha_deveDescartarVencidas_antesDeAtingirTeto() {
        // bloqueado: janela aberta às 10h00 (a mais antiga), bloqueio das 10h14 às 10h29
        service.registrarFalha("bloqueado@exemplo.com");
        relogio.avancar(Duration.ofMinutes(1));
        for (int i = 0; i < 9_999; i++) {
            service.registrarFalha("pessoa" + i + "@exemplo.com");
        }
        relogio.avancar(Duration.ofMinutes(13));
        falhar("bloqueado@exemplo.com", 4);
        assertThat(service.estaBloqueado("bloqueado@exemplo.com")).isTrue();

        // 10h20: as 9 999 janelas abertas às 10h01 venceram; o bloqueio ainda vale
        relogio.avancar(Duration.ofMinutes(6));
        service.registrarFalha("novo@exemplo.com");

        assertThat(service.estaBloqueado("bloqueado@exemplo.com")).isTrue();
    }
}
