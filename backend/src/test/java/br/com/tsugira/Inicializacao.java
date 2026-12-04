package br.com.tsugira;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;

/**
 * Sobe o backend inteiro com variáveis de ambiente escolhidas pelo teste, para os testes de
 * inicialização (UC-33, RS-27, RS-29). Argumentos de linha de comando têm precedência sobre o .env.
 */
public final class Inicializacao {

    private Inicializacao() {
    }

    public static ConfigurableApplicationContext iniciar(Map<String, String> variaveis) {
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
        return new SpringApplicationBuilder(TsugiraApplication.class, ConfiguracaoDeTeste.class).run(argumentos);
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
