package br.com.tsugira;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Function;

import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Sobe o backend inteiro com variáveis de ambiente escolhidas pelo teste, para os testes de
 * inicialização (UC-33, RS-27, RS-29). Argumentos de linha de comando têm precedência sobre o .env.
 */
public final class Inicializacao {

    private static final HttpClient HTTP = HttpClient.newHttpClient();

    private Inicializacao() {
    }

    public static ConfigurableApplicationContext iniciar(Map<String, String> variaveis, Class<?>... configuracoesExtras) {
        Map<String, String> todas = new LinkedHashMap<>();
        todas.put("server.port", "0");
        todas.put("spring.main.banner-mode", "off");
        todas.put("JWT_SECRET", TesteDeIntegracao.CHAVE_JWT);
        todas.put("FRONTEND_ORIGEM", TesteDeIntegracao.ORIGEM_DO_FRONTEND);
        todas.put("ADMIN_EMAIL", "admin.base@exemplo.com");
        todas.put("ADMIN_SENHA", "Adm1n#" + TesteDeIntegracao.textoAleatorio(12));
        todas.put("DEMO_ATIVA", "false");
        // IN-5 (RS-29): fora do perfil dev o backend não inicia sem CONTATO_EMAIL; RS-42: nenhum SMTP do .env
        todas.put("CONTATO_EMAIL", "contato.base@exemplo.com");
        todas.put("SMTP_HOST", "");
        todas.put("tsugira.pwned-passwords.url", TesteDeIntegracao.SENHAS_VAZADAS.url());
        todas.putAll(variaveis);
        String[] argumentos = todas.entrySet().stream()
                .map(variavel -> "--" + variavel.getKey() + "=" + variavel.getValue())
                .toArray(String[]::new);
        List<Class<?>> fontes = new ArrayList<>(List.of(TsugiraApplication.class, ConfiguracaoDeTeste.class));
        fontes.addAll(List.of(configuracoesExtras));
        return new SpringApplicationBuilder(fontes.toArray(Class<?>[]::new)).run(argumentos);
    }

    /**
     * Sobe de novo sem limpar o tsugira_test, como uma reinicialização do backend sobre o banco que já existe
     * (RS-55: a conta ADMIN única depende das contas gravadas antes da subida). A trava do tsugira_dev continua.
     */
    public static ConfigurableApplicationContext reiniciar(Map<String, String> variaveis, Class<?>... configuracoesExtras) {
        Map<String, String> comBancoMantido = new LinkedHashMap<>(variaveis);
        comBancoMantido.put(ConfiguracaoDeTeste.MANTER_SCHEMA, "true");
        return iniciar(comBancoMantido, configuracoesExtras);
    }

    /** Parte do tsugira_test limpo e grava o que o teste precisa antes da próxima subida; sem ADMIN_EMAIL, nada muda nas contas. */
    public static void prepararBanco(Consumer<JdbcTemplate> preparo) {
        try (ConfigurableApplicationContext app = iniciar(Map.of("ADMIN_EMAIL", "", "ADMIN_SENHA", ""))) {
            preparo.accept(app.getBean(JdbcTemplate.class));
        }
    }

    /** Lê o banco como ficou, numa subida sem ADMIN_EMAIL (que não altera conta nenhuma) e sem limpar o schema. */
    public static <T> T lerBanco(Function<JdbcTemplate, T> leitura) {
        try (ConfigurableApplicationContext app = reiniciar(Map.of("ADMIN_EMAIL", "", "ADMIN_SENHA", ""))) {
            return leitura.apply(app.getBean(JdbcTemplate.class));
        }
    }

    /**
     * Requisição HTTP de verdade ao backend iniciado, com o par cookie XSRF-TOKEN e cabeçalho X-XSRF-TOKEN (RS-08).
     * corpoJson nulo é requisição sem corpo; cookieDeSessao nulo, sem sessão.
     */
    public static HttpResponse<String> pedir(ConfigurableApplicationContext app, String metodo, String caminho,
            String corpoJson, String cookieDeSessao) {
        return pedir(app, metodo, caminho, corpoJson, cookieDeSessao, Map.of());
    }

    /** Igual à anterior, com cabeçalhos extras (RS-24: Origin e X-Forwarded-* forjados). */
    public static HttpResponse<String> pedir(ConfigurableApplicationContext app, String metodo, String caminho,
            String corpoJson, String cookieDeSessao, Map<String, String> cabecalhos) {
        String porta = app.getEnvironment().getProperty("local.server.port");
        String tokenCsrf = UUID.randomUUID().toString();
        String cookies = "XSRF-TOKEN=" + tokenCsrf + (cookieDeSessao == null ? "" : "; " + cookieDeSessao);
        HttpRequest.Builder pedido = HttpRequest.newBuilder(URI.create("http://localhost:" + porta + caminho))
                .header("Cookie", cookies)
                .header("X-XSRF-TOKEN", tokenCsrf)
                .method(metodo, corpoJson == null ? HttpRequest.BodyPublishers.noBody()
                        : HttpRequest.BodyPublishers.ofString(corpoJson));
        if (corpoJson != null) {
            pedido.header("Content-Type", "application/json");
        }
        cabecalhos.forEach(pedido::header);
        try {
            return HTTP.send(pedido.build(), HttpResponse.BodyHandlers.ofString());
        } catch (IOException e) {
            throw new IllegalStateException("O backend iniciado pelo teste não respondeu.", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

    /** As mensagens da exceção e de todas as causas, para conferir o motivo e o que não pode aparecer. */
    public static String mensagens(Throwable erro) {
        StringBuilder texto = new StringBuilder();
        for (Throwable atual = erro; atual != null; atual = atual.getCause()) {
            texto.append(atual.getMessage()).append('\n');
        }
        return texto.toString();
    }
}
