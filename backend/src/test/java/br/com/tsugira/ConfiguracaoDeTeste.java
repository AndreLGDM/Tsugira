package br.com.tsugira;

import java.sql.Connection;
import java.sql.ResultSet;
import java.time.Instant;

import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/**
 * Beans só dos testes: o relógio ajustável, o remetente simulado e a recriação do tsugira_test pelo Flyway.
 */
@TestConfiguration(proxyBeanMethods = false)
public class ConfiguracaoDeTeste {

    @Bean
    @Primary
    public RelogioAjustavel relogioDeTeste() {
        return new RelogioAjustavel(Instant.now(), RelogioAjustavel.FUSO);
    }

    /** RS-42: nos testes nenhum e-mail sai de verdade; o remetente simulado tem prioridade sobre o do perfil. */
    @Bean
    @Primary
    public RemetenteSimulado remetenteSimulado() {
        return new RemetenteSimulado();
    }

    /** Limpa e recria o schema antes da suíte, e só se ele for o tsugira_test (trava do tsugira_dev). */
    @Bean
    public FlywayMigrationStrategy limparERecriarTsugiraTest() {
        return flyway -> {
            String schema;
            try (Connection conexao = flyway.getConfiguration().getDataSource().getConnection();
                    ResultSet rs = conexao.createStatement().executeQuery("SELECT DATABASE()")) {
                rs.next();
                schema = rs.getString(1);
            } catch (Exception e) {
                throw new IllegalStateException(VerificacaoDoBancoDeTeste.MENSAGEM + " Causa: " + e.getMessage(), e);
            }
            if (!"tsugira_test".equals(schema)) {
                throw new IllegalStateException("Os testes só podem limpar o schema tsugira_test, mas DB_TEST_URL aponta para '"
                        + schema + "'. Corrija DB_TEST_URL no .env.");
            }
            flyway.clean();
            flyway.migrate();
        };
    }
}
