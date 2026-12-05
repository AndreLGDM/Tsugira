package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;

import jakarta.servlet.http.Cookie;

import org.hamcrest.Matchers;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.http.MediaType;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.Inicializacao;
import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.PublicoPrioritario;

/** GET /api/indicadores (UC-12; RF-26 / CA-1, CA-2; RS-09, RS-14, RS-22). */
class IndicadorControllerTest extends TesteDeIntegracao {

    private static final List<String> PUBLICOS = Arrays.stream(PublicoPrioritario.values()).map(Enum::name).toList();

    private List<String> categoriasEmOrdem() {
        return jdbc.queryForList("SELECT nome FROM categoria ORDER BY nome", String.class);
    }

    private static long total(String corpo, String lista, String nome) {
        List<Number> totais = JsonPath.read(corpo, "$." + lista + "[?(@.nome == '" + nome + "')].total");
        assertThat(totais).as("%s em %s", nome, lista).hasSize(1);
        return totais.get(0).longValue();
    }

    @Test
    @DisplayName("RF-26 / CA-2, RS-09: sem sessão e sem oportunidades, responde 200 com todas as categorias e os 7 públicos em zero")
    void consultar_semOportunidades_deveResponderZerosParaTodos() throws Exception {
        String corpo = mvc.perform(get("/api/indicadores"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.porCategoria[*].total", Matchers.everyItem(Matchers.is(0))))
                .andExpect(jsonPath("$.porPublicoPrioritario[*].total", Matchers.everyItem(Matchers.is(0))))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(JsonPath.<List<String>>read(corpo, "$.porCategoria[*].nome")).containsExactlyElementsOf(categoriasEmOrdem());
        assertThat(JsonPath.<List<String>>read(corpo, "$.porPublicoPrioritario[*].nome")).containsExactlyElementsOf(PUBLICOS);
    }

    @Test
    @DisplayName("RF-26 / CA-1, RS-14: conta por categoria e por público só as oportunidades disponíveis e abertas")
    void consultar_deveContarSoAsDisponiveisEAbertas() throws Exception {
        long aprovada = gravarOrganizacao(gravarUsuario("Joana Lima", "joana@exemplo.com", "Tsugira#2026a", "ORGANIZACAO"),
                "Coletivo Travessia", "APROVADA", null);
        long pendente = gravarOrganizacao(gravarUsuario("Rita Alves", "rita@exemplo.com", "Tsugira#2026a", "ORGANIZACAO"),
                "Rede Pendente", "PENDENTE", null);
        gravarOportunidade(aprovada, "Curso de informatica basica", "Inclusão digital", "MULHERES", "Recife");
        gravarOportunidade(aprovada, "Oficina de internet segura", "Inclusão digital", "GERAL", "Olinda");
        gravarOportunidade(aprovada, "Mutirao de documentos", "Documentação e cidadania", "MULHERES", "Recife");
        long vencida = gravarOportunidade(aprovada, "Curso que ja fechou", "Inclusão digital", "MULHERES", "Recife");
        jdbc.update("UPDATE oportunidade SET prazo = ? WHERE id = ?", java.time.LocalDate.now(relogio).minusDays(1), vencida);
        long removida = gravarOportunidade(aprovada, "Curso removido", "Inclusão digital", "MULHERES", "Recife");
        jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", removida);
        gravarOportunidade(pendente, "Curso da pendente", "Inclusão digital", "MIGRANTES", "Recife");

        String corpo = mvc.perform(get("/api/indicadores")).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(total(corpo, "porCategoria", "Inclusão digital")).isEqualTo(2);
        assertThat(total(corpo, "porCategoria", "Documentação e cidadania")).isEqualTo(1);
        assertThat(total(corpo, "porCategoria", "Orientação jurídica")).isZero();
        assertThat(total(corpo, "porPublicoPrioritario", "MULHERES")).isEqualTo(2);
        assertThat(total(corpo, "porPublicoPrioritario", "GERAL")).isEqualTo(1);
        assertThat(total(corpo, "porPublicoPrioritario", "MIGRANTES")).isZero();
        assertThat(JsonPath.<List<String>>read(corpo, "$.porPublicoPrioritario[*].nome")).containsExactlyElementsOf(PUBLICOS);
    }

    @Test
    @DisplayName("RS-22: os indicadores não trazem dado de pessoa nem de organização, e a sessão não muda a resposta")
    void consultar_naoDeveTrazerDadoDePessoa() throws Exception {
        long responsavel = gravarUsuario("Joana Lima", "joana@exemplo.com", "Tsugira#2026a", "ORGANIZACAO");
        long aprovada = gravarOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);
        gravarOportunidade(aprovada, "Curso de informatica basica", "Inclusão digital", "MULHERES", "Recife");

        String semSessao = mvc.perform(get("/api/indicadores")).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        String comSessao = mvc.perform(get("/api/indicadores").cookie(sessaoPorToken(responsavel))).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(semSessao).isEqualTo(comSessao)
                .doesNotContain("Joana", "joana@exemplo.com", "Coletivo Travessia", "Curso de informatica", "Recife");
    }

    @Test
    @DisplayName("RS-09: GET /api/indicadores é público e ignora o cookie de sessão inválido; POST no mesmo caminho responde 401")
    void consultar_deveSerPublico_eOutroVerboExigirSessao() throws Exception {
        String semCookie = mvc.perform(get("/api/indicadores")).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        String comCookieInvalido = mvc.perform(get("/api/indicadores").cookie(new Cookie(COOKIE_DE_SESSAO, "token.vencido.invalido")))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(comCookieInvalido).isEqualTo(semCookie);
        mvc.perform(post("/api/indicadores").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    // ---------- aviso de demonstração (UC-12 diagrama 2; RNF-08 / CA-4, PT-12) ----------

    @Test
    @DisplayName("RNF-08 / CA-4: sem DEMO_ATIVA verdadeira, os indicadores trazem demonstracao falso")
    void consultar_semDemo_deveTrazerDemonstracaoFalso() throws Exception {
        // o contexto destes testes sobe com DEMO_ATIVA=false (TesteDeIntegracao)
        mvc.perform(get("/api/indicadores"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.demonstracao").value(false));
    }

    @Test
    @DisplayName("RNF-08 / CA-4, RS-09: com DEMO_ATIVA=true, os indicadores trazem demonstracao verdadeiro, sem sessão")
    void consultar_comDemo_deveTrazerDemonstracaoVerdadeiro() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(java.util.Map.of(
                "DEMO_ATIVA", "true", "DEMO_SENHA", "Demo#Tsugira2026"))) {
            var resposta = Inicializacao.pedir(app, "GET", "/api/indicadores", null, null);

            assertThat(resposta.statusCode()).isEqualTo(200);
            assertThat(JsonPath.<Boolean>read(resposta.body(), "$.demonstracao")).isTrue();
        }
    }
}
