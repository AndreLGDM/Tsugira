package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.io.IOException;
import java.net.http.HttpResponse;
import java.util.HashMap;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.core.Ordered;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.filter.ForwardedHeaderFilter;

import br.com.tsugira.Inicializacao;
import br.com.tsugira.VerificacaoDoBancoDeTeste;
import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.service.TokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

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
    @DisplayName("RS-08, RS-24: num pedido HTTP real, sem HTTPS e com X-Forwarded-Proto http, o cookie XSRF-TOKEN sai Secure e SameSite=Strict, sem HttpOnly")
    void cookieXsrf_deveSairSecureESameSiteStrict_noPedidoHttpReal() throws Exception {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of())) {
            String porta = app.getEnvironment().getProperty("local.server.port");
            java.net.http.HttpRequest pedido = java.net.http.HttpRequest
                    .newBuilder(java.net.URI.create("http://localhost:" + porta + "/api/categorias"))
                    .header("X-Forwarded-Proto", "http").GET().build();
            HttpResponse<String> resposta = java.net.http.HttpClient.newHttpClient()
                    .send(pedido, HttpResponse.BodyHandlers.ofString());

            String xsrf = resposta.headers().allValues("Set-Cookie").stream()
                    .filter(c -> c.startsWith("XSRF-TOKEN=")).findFirst().orElse(null);
            assertThat(xsrf).isNotNull().contains("Secure", "SameSite=Strict", "Path=/").doesNotContainIgnoringCase("HttpOnly");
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

    private static final String ECO = "/teste/eco-da-requisicao";
    // endereço de documentação (RFC 5737) e origem fictícia
    private static final String IP_FORJADO = "203.0.113.9";
    private static final Map<String, String> ENCAMINHADOS_FORJADOS = Map.of(
            "X-Forwarded-Host", "site-falso.example",
            "X-Forwarded-Proto", "https",
            "X-Forwarded-Port", "443",
            "X-Forwarded-For", IP_FORJADO,
            "Forwarded", "for=" + IP_FORJADO + ";host=site-falso.example;proto=https");

    /**
     * Filtro de teste que devolve o esquema, o servidor e o endereço remoto como a aplicação os enxerga, depois do
     * Tomcat (RemoteIpValve, estratégia NATIVE) e antes da segurança. Sem @Configuration de propósito: entra só
     * como fonte da subida que o pede, e a varredura de componentes não o encontra.
     */
    static class EcoDaRequisicao {

        @Bean
        OncePerRequestFilter ecoDaRequisicao() {
            return new FiltroDeEco();
        }
    }

    static class FiltroDeEco extends OncePerRequestFilter implements Ordered {

        @Override
        protected void doFilterInternal(HttpServletRequest requisicao, HttpServletResponse resposta, FilterChain cadeia)
                throws IOException, ServletException {
            if (!ECO.equals(requisicao.getRequestURI())) {
                cadeia.doFilter(requisicao, resposta);
                return;
            }
            resposta.setContentType("text/plain");
            resposta.getWriter().write(requisicao.getScheme() + "|" + requisicao.getServerName() + "|"
                    + requisicao.getServerPort() + "|" + requisicao.getRemoteAddr());
        }

        @Override
        public int getOrder() {
            // depois do ForwardedHeaderFilter (estratégia FRAMEWORK, ordem HIGHEST_PRECEDENCE) e antes da segurança
            return Ordered.HIGHEST_PRECEDENCE + 10;
        }
    }

    private static long categorias(ConfigurableApplicationContext app) {
        return app.getBean(JdbcTemplate.class).queryForObject("SELECT COUNT(*) FROM categoria", Long.class);
    }

    @Test
    @DisplayName("RS-24: com plataforma de nuvem detectada, POST de outra origem com X-Forwarded-* forjados responde 403 e nada é gravado")
    void post_deOutraOrigem_deveResponder403_quandoPlataformaDeNuvemDetectada() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(
                Map.of("spring.main.cloud-platform", "kubernetes"), EcoDaRequisicao.class)) {
            long admin = app.getBean(JdbcTemplate.class)
                    .queryForObject("SELECT id FROM usuario WHERE email = 'admin.base@exemplo.com'", Long.class);
            String sessao = TesteDeIntegracao.COOKIE_DE_SESSAO + "=" + app.getBean(TokenService.class).emitirCookie(admin).getValue();
            String corpo = "{\"nome\":\"Finanças pessoais\"}";
            long antes = categorias(app);

            Map<String, String> deOutraOrigem = new HashMap<>(ENCAMINHADOS_FORJADOS);
            deOutraOrigem.put("Origin", "https://site-falso.example");
            HttpResponse<String> recusada = Inicializacao.pedir(app, "POST", "/api/categorias", corpo, sessao, deOutraOrigem);

            assertThat(recusada.statusCode()).isEqualTo(403);
            assertThat(categorias(app)).isEqualTo(antes);

            // controle: a origem configurada, com os mesmos cabeçalhos forjados, é aceita
            Map<String, String> daOrigemConfigurada = new HashMap<>(ENCAMINHADOS_FORJADOS);
            daOrigemConfigurada.put("Origin", TesteDeIntegracao.ORIGEM_DO_FRONTEND);
            HttpResponse<String> aceita = Inicializacao.pedir(app, "POST", "/api/categorias", corpo, sessao, daOrigemConfigurada);

            assertThat(aceita.statusCode()).isEqualTo(201);
            assertThat(categorias(app)).isEqualTo(antes + 1);
        }
    }

    @Test
    @DisplayName("RS-24: com plataforma de nuvem detectada, a estratégia efetiva não é NATIVE: esquema, servidor e IP não seguem os cabeçalhos")
    void requisicao_naoDeveSeguirCabecalhosEncaminhados_quandoPlataformaDeNuvemDetectada() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(
                Map.of("spring.main.cloud-platform", "kubernetes"), EcoDaRequisicao.class)) {
            String porta = app.getEnvironment().getProperty("local.server.port");

            HttpResponse<String> eco = Inicializacao.pedir(app, "GET", ECO, null, null, ENCAMINHADOS_FORJADOS);

            assertThat(eco.statusCode()).isEqualTo(200);
            String[] visto = eco.body().split("[|]");
            assertThat(visto[0]).as("esquema").isEqualTo("http");
            assertThat(visto[1]).as("servidor").isEqualTo("localhost");
            assertThat(visto[2]).as("porta").isEqualTo(porta);
            assertThat(visto[3]).as("endereço remoto").isNotEqualTo(IP_FORJADO);
        }
    }
}
