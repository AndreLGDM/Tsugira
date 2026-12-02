package br.com.tsugira;

import java.io.IOException;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.util.Properties;

import org.junit.jupiter.api.extension.BeforeAllCallback;
import org.junit.jupiter.api.extension.ExtensionContext;

/**
 * Antes de cada classe que usa o banco, confere uma vez por execução se o tsugira_test responde.
 * Se não responder, cada uma dessas classes falha logo no início com esta mensagem, sem tentar
 * subir o Spring, em vez de dezenas de testes vermelhos por motivo indireto.
 */
public class VerificacaoDoBancoDeTeste implements BeforeAllCallback {

    static final String MENSAGEM = "Não foi possível conectar ao banco de testes (schema tsugira_test). Confira: "
            + "1) o serviço do MySQL está iniciado (serviço MySQL84; no PowerShell como administrador: Start-Service MySQL84); "
            + "2) o schema tsugira_test e o usuário tsugira_app existem (execute db/criar-banco.sql uma vez); "
            + "3) DB_TEST_URL, DB_USER e DB_PASSWORD estão preenchidos e corretos no .env da raiz do repositório.";

    // resultado da primeira conferência: "" quando o banco respondeu
    private static String falha;

    @Override
    public void beforeAll(ExtensionContext contexto) {
        synchronized (VerificacaoDoBancoDeTeste.class) {
            if (falha == null) {
                falha = conferir();
            }
        }
        if (!falha.isEmpty()) {
            throw new IllegalStateException(falha);
        }
    }

    private static String conferir() {
        Properties env = lerDotEnv();
        String url = variavel("DB_TEST_URL", env);
        String usuario = variavel("DB_USER", env);
        String senha = variavel("DB_PASSWORD", env);
        if (url == null || usuario == null || senha == null) {
            return MENSAGEM + " Faltam variáveis: copie .env.example para .env e preencha.";
        }
        try (Connection conexao = DriverManager.getConnection(url, usuario, senha)) {
            return "";
        } catch (Exception e) {
            // a mensagem do driver não traz a senha
            return MENSAGEM + " Causa: " + e.getMessage();
        }
    }

    private static String variavel(String nome, Properties env) {
        String valor = System.getenv(nome);
        return valor != null ? valor : env.getProperty(nome);
    }

    /** O mesmo arquivo que o Spring importa (spring.config.import); no CI ele não existe. */
    private static Properties lerDotEnv() {
        Properties env = new Properties();
        Path arquivo = Path.of("..", ".env");
        if (Files.exists(arquivo)) {
            try (Reader leitor = Files.newBufferedReader(arquivo, StandardCharsets.UTF_8)) {
                env.load(leitor);
            } catch (IOException e) {
                throw new IllegalStateException("Não foi possível ler o .env da raiz do repositório.", e);
            }
        }
        return env;
    }
}
