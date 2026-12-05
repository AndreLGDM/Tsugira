package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.web.filter.ForwardedHeaderFilter;

import br.com.tsugira.Inicializacao;
import br.com.tsugira.VerificacaoDoBancoDeTeste;
import br.com.tsugira.TesteDeIntegracao;

/** RS-27: a chave do token vem só do ambiente e precisa ter 32 bytes ou mais. */
@ExtendWith({VerificacaoDoBancoDeTeste.class, OutputCaptureExtension.class})
class SecurityConfigInicializacaoTest {

    @ParameterizedTest(name = "chave com {0} bytes")
    @ValueSource(ints = {0, 31})
    @DisplayName("RS-27: o backend não inicia sem a chave do token ou com chave curta, e não mostra o valor")
    void iniciar_deveFalhar_quandoChaveAusenteOuCurta(int bytes, CapturedOutput saida) {
        // chave gerada na hora, sem valor fixo no repositório
        String chave = TesteDeIntegracao.textoAleatorio(48).substring(0, bytes);

        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(Map.of("JWT_SECRET", chave)).close());

        assertThat(erro).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("JWT_SECRET");
        if (!chave.isEmpty()) {
            assertThat(Inicializacao.mensagens(erro)).doesNotContain(chave);
            assertThat(saida.getAll()).doesNotContain(chave);
        }
    }

    @Test
    @DisplayName("RS-27: o backend inicia com chave de exatamente 32 bytes")
    void iniciar_deveSubir_quandoChaveTem32Bytes() {
        String chave = TesteDeIntegracao.textoAleatorio(48).substring(0, 32);

        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("JWT_SECRET", chave))) {
            assertThat(app.isActive()).isTrue();
        }
    }

    @Test
    @DisplayName("RS-24: a estratégia de cabeçalhos encaminhados é none e nenhum filtro de cabeçalhos encaminhados existe")
    void iniciar_naoDeveConfiarEmCabecalhosEncaminhados() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of())) {
            assertThat(app.getEnvironment().getProperty("server.forward-headers-strategy")).isEqualToIgnoringCase("none");
            assertThat(app.getBeansOfType(ForwardedHeaderFilter.class)).isEmpty();
            // nome do registro que o Spring Boot cria com a estratégia framework (ServletWebServerConfiguration)
            assertThat(app.containsBean("forwardedHeaderFilter")).isFalse();
        }
    }
}
