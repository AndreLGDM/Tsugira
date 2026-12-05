package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.ActiveProfiles;

import br.com.tsugira.TesteDeIntegracao;

import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * O contrato OpenAPI só é servido no perfil dev (ADR-023); docs/openapi.json guarda a cópia
 * legível no GitHub. O Maven roda os testes na pasta backend/.
 */
class ContratoOpenApiExportadoTest {

    private static final Path ARQUIVO = Path.of("../docs/openapi.json");
    private static final String COMANDO = "cd backend; mvn test \"-Dtest=ContratoOpenApiExportadoTest\" \"-Dopenapi.gravar=true\"";

    // Chaves ordenadas e indentação deixam o arquivo estável entre execuções e legível no diff.
    private static final JsonMapper NORMALIZADOR = JsonMapper.builder()
            .enable(SerializationFeature.INDENT_OUTPUT)
            .enable(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS)
            .build();

    private static String normalizar(String json) {
        String indentado = NORMALIZADOR.writeValueAsString(NORMALIZADOR.readValue(json, Object.class));
        // O indentador usa a quebra de linha do sistema; LF fixo para Windows e CI gerarem o mesmo arquivo.
        return indentado.replace("\r\n", "\n") + "\n";
    }

    @Nested
    @ActiveProfiles("dev")
    class NoPerfilDev extends TesteDeIntegracao {

        @Test
        @DisplayName("ADR-023: docs/openapi.json é igual ao contrato que o perfil dev serve em /v3/api-docs")
        void contratoExportado_deveSerIgualAoServido_noPerfilDev() throws Exception {
            String servido = normalizar(mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8));

            if (Boolean.getBoolean("openapi.gravar")) {
                Files.writeString(ARQUIVO, servido, StandardCharsets.UTF_8);
                return;
            }

            assertThat(ARQUIVO)
                    .as("docs/openapi.json não existe; gere com: %s", COMANDO)
                    .exists();
            String exportado = Files.readString(ARQUIVO, StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertThat(exportado)
                    .as("docs/openapi.json está desatualizado em relação ao contrato servido; regenere com: %s", COMANDO)
                    .isEqualTo(servido);
        }
    }
}
