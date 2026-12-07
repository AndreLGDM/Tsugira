package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.TesteDeIntegracao;

/**
 * O teto de page nas seis listagens paginadas, pela aplicação inteira (trecho comum, seção 6; RNF-03 / CA-2, RS-26, FV-6).
 * A conferência é do PaginaInterceptor, depois da cadeia de segurança e antes do controller; este teste só vê o efeito.
 */
class PaginaInterceptorTest extends TesteDeIntegracao {

    private static final String TETO = "42949672";
    private static final List<String> LISTAGENS = List.of(
            "GET /api/oportunidades",
            "GET /api/organizacoes/minha/oportunidades",
            "GET /api/inscricoes/minhas",
            "GET /api/inscricoes?oportunidadeId=",
            "GET /api/organizacoes",
            "POST /api/usuarios/busca");

    private long admin;
    private long cidadao;
    private long responsavel;
    private long oportunidade;

    @BeforeEach
    void montarUmItemEmCadaListagem() {
        admin = gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", "Tsugira#2026a", "ADMIN");
        cidadao = gravarUsuario("Rita Alves", "rita@exemplo.com", "Tsugira#2026a", "CIDADAO");
        responsavel = gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "ORGANIZACAO");
        long organizacao = gravarOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);
        oportunidade = gravarOportunidade(organizacao, "Curso gratuito de informática básica", "Inclusão digital",
                "MULHERES", "Recife");
        jdbc.update("INSERT INTO inscricao (usuario_id, oportunidade_id, mensagem, status, criado_em) "
                + "VALUES (?, ?, NULL, 'PENDENTE', NOW())", cidadao, oportunidade);
    }

    /** A listagem com a sessão do perfil que tem acesso; a busca pública vai sem sessão. */
    private MockHttpServletRequestBuilder listar(String listagem, String page, String size) {
        MockHttpServletRequestBuilder pedido = switch (listagem) {
            case "GET /api/oportunidades" -> get("/api/oportunidades");
            case "GET /api/organizacoes/minha/oportunidades" ->
                get("/api/organizacoes/minha/oportunidades").cookie(sessaoPorToken(responsavel));
            case "GET /api/inscricoes/minhas" -> get("/api/inscricoes/minhas").cookie(sessaoPorToken(cidadao));
            case "GET /api/inscricoes?oportunidadeId=" -> get("/api/inscricoes")
                    .queryParam("oportunidadeId", String.valueOf(oportunidade)).cookie(sessaoPorToken(responsavel));
            case "GET /api/organizacoes" -> get("/api/organizacoes").cookie(sessaoPorToken(admin));
            default -> post("/api/usuarios/busca").cookie(sessaoPorToken(admin)).with(comTokenCsrf())
                    .contentType(MediaType.APPLICATION_JSON).content("{}");
        };
        pedido.queryParam("page", page);
        return size == null ? pedido : pedido.queryParam("size", size);
    }

    private static String corpo(MvcResult resultado) throws Exception {
        return resultado.getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    static Stream<Arguments> paginasAcimaDoTeto() {
        return LISTAGENS.stream().flatMap(listagem -> Stream.of("42949673", "2147483647").flatMap(page ->
                Stream.of("20", "50").map(size -> Arguments.of(listagem, page, size))));
    }

    @ParameterizedTest(name = "{0}, page={1}, size={2}")
    @MethodSource("paginasAcimaDoTeto")
    @DisplayName("RNF-03 / CA-2, RS-26: página acima do teto responde 400 em campos.page, antes da consulta")
    void paginaAcimaDoTeto_deveResponder400EmPage(String listagem, String page, String size) throws Exception {
        MvcResult resultado = mvc.perform(listar(listagem, page, size)).andReturn();

        assertThat(resultado.getResponse().getStatus()).as("status de %s?page=%s&size=%s", listagem, page, size).isEqualTo(400);
        assertThat(resultado.getResponse().getContentType()).startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        Map<String, Object> campos = JsonPath.read(corpo(resultado), "$.campos");
        assertThat(campos).containsExactly(Map.entry("page", "Valor inválido."));
        assertThat(corpo(resultado)).doesNotContain(page, "java.", "org.", "Exception", "SQL");
    }

    static Stream<Arguments> paginaNoTeto() {
        return LISTAGENS.stream().flatMap(listagem -> Stream.of("20", "50").map(size -> Arguments.of(listagem, size)));
    }

    @ParameterizedTest(name = "{0}, size={1}")
    @MethodSource("paginaNoTeto")
    @DisplayName("RNF-03 / CA-2, RS-26: page=42949672 responde 200 com a lista vazia")
    void paginaNoTeto_deveResponder200ComListaVazia(String listagem, String size) throws Exception {
        MvcResult resultado = mvc.perform(listar(listagem, TETO, size)).andReturn();

        assertThat(resultado.getResponse().getStatus()).as("status de %s?page=%s&size=%s", listagem, TETO, size).isEqualTo(200);
        String caminho = listagem.startsWith("GET /api/inscricoes?") ? "$.inscricoes.conteudo" : "$.conteudo";
        List<Object> conteudo = JsonPath.read(corpo(resultado), caminho);
        assertThat(conteudo).isEmpty();
    }

    static Stream<Arguments> paginasQueOResolvedorTrata() {
        return LISTAGENS.stream().flatMap(listagem -> Stream.of("abc", "-1", "99999999999")
                .map(page -> Arguments.of(listagem, page)));
    }

    @ParameterizedTest(name = "{0}, page={1}")
    @MethodSource("paginasQueOResolvedorTrata")
    @DisplayName("RS-26, RS-23: page que não é lido como inteiro dentro do teto segue o resolvedor e nunca dá 5xx")
    void paginaQueOResolvedorTrata_nuncaDeveDar5xx(String listagem, String page) throws Exception {
        MvcResult resultado = mvc.perform(listar(listagem, page, null)).andReturn();

        assertThat(resultado.getResponse().getStatus()).as("status de %s?page=%s", listagem, page).isLessThan(500);
    }
}
