package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.service.OportunidadeService;
import br.com.tsugira.service.OrganizacaoService;
import br.com.tsugira.service.TokenService;
import br.com.tsugira.service.UsuarioDetailsService;
import br.com.tsugira.service.UsuarioService;

class ApiExceptionHandlerTest extends TesteDeIntegracao {

    private static final String[] DETALHES_INTERNOS = {"trace", "exception", "java.", "org.", "tools.jackson", "SQL", "usuario."};

    // só para provocar um erro inesperado no meio da requisição
    @MockitoBean
    private UsuarioService usuarioService;

    // só para simular o banco fora do ar na conferência da senha do login
    @MockitoBean
    private UsuarioDetailsService usuarioDetailsService;

    // só para simular a falha de versão na gravação da aprovação e da edição do perfil (UC-26, UC-14, RS-15)
    @MockitoBean
    private OrganizacaoService organizacaoService;

    // só para provocar o erro inesperado da linha de log do 500 (RS-33) e conferir que o corpo ilegível não chega a ele
    @MockitoBean
    private OportunidadeService oportunidadeService;

    @Autowired
    private TokenService tokenService;

    @Test
    @DisplayName("RS-23: erro inesperado responde 500 sem detalhe interno")
    void erroInesperado_deveResponder500SemDetalheInterno() throws Exception {
        when(usuarioService.cadastrarCidadao(any())).thenThrow(new IllegalStateException(
                "SQL [insert into usuario.email] falhou em org.hibernate.engine java.sql.SQLException"));

        String corpo = mvc.perform(post("/api/usuarios").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "1990-05-10"))))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Ocorreu um erro inesperado. Tente de novo mais tarde."))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
    }

    @Test
    @DisplayName("RS-23: corpo malformado responde 400 no formato padrão, sem campos e sem detalhe interno")
    void corpoMalformado_deveResponder400NoFormatoPadrao() throws Exception {
        String corpo = mvc.perform(post("/api/usuarios").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\": \"Maria\", \"email\": "))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos").doesNotExist())
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
    }

    @Test
    @DisplayName("RS-23: rota inexistente e método não aceito, com sessão, saem no formato padrão")
    void rotaInexistenteEMetodoNaoAceito_devemSairEmProblemJson() throws Exception {
        // o cadastro está simulado nesta classe: a conta entra direto no banco e a sessão vem do TokenService
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Maria Souza', 'maria@exemplo.com', ?, '1990-05-10', 'CIDADAO', true, NOW())", "x".repeat(60));
        long id = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'maria@exemplo.com'", Long.class);
        Cookie sessao = new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(id).getValue());

        String corpo404 = mvc.perform(get("/api/rota-que-nao-existe").cookie(sessao))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn().getResponse().getContentAsString();
        String corpo405 = mvc.perform(delete("/api/auth/login").cookie(sessao).with(comTokenCsrf()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo404).doesNotContain(DETALHES_INTERNOS);
        assertThat(corpo405).doesNotContain(DETALHES_INTERNOS);
    }

    @Test
    @DisplayName("RS-04, RS-23: banco fora do ar na conferência do login responde 500 sem detalhe interno, sem contar falha nem bloquear")
    void login_deveResponder500SemContarFalha_quandoBancoFalhaNaConferencia() throws Exception {
        when(usuarioDetailsService.loadUserByUsername(any())).thenThrow(new DataAccessResourceFailureException(
                "Communications link failure: SQL [select from usuario] org.hibernate java.sql.SQLException"));

        // seis vezes: se a falha fosse contada, as cinco primeiras dariam 401 e a sexta 429 (UC-03, ADR-027)
        for (int tentativa = 1; tentativa <= 6; tentativa++) {
            String corpo = mvc.perform(post("/api/auth/login").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\": \"maria@exemplo.com\", \"senha\": \"Tsugira#2026a\"}"))
                    .andExpect(status().isInternalServerError())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.detail").value("Ocorreu um erro inesperado. Tente de novo mais tarde."))
                    .andReturn().getResponse().getContentAsString();

            assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
        }
    }

    @Test
    @DisplayName("RF-08 / CA-23, RS-15, RS-23: a falha de versão na gravação responde 409, não 500")
    void falhaDeVersao_deveResponder409SemDetalheInterno() throws Exception {
        // a classe que o Spring lança na trava otimista do JPA é subclasse desta (Context7, spring-orm)
        when(organizacaoService.aprovar(any(), any(), any()))
                .thenThrow(new ObjectOptimisticLockingFailureException(Organizacao.class, 30L));
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Carla Mendes', 'carla.admin@exemplo.com', ?, NULL, 'ADMIN', true, NOW())", "x".repeat(60));
        long admin = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'carla.admin@exemplo.com'", Long.class);
        Cookie sessao = new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(admin).getValue());

        String corpo = mvc.perform(post("/api/organizacoes/{id}/aprovacao", 30L).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"conferencias\": [\"CONTATO\"], \"observacao\": \"Telefone e e-mail conferidos.\", \"versao\": 0}"))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Os dados da organização mudaram. Confira de novo."))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
        assertThat(corpo).doesNotContain("Organizacao", "br.com", "optimistic", "identifier");
    }

    @Test
    @DisplayName("RS-15, RS-23: a falha de versão na gravação responde 409, não 500")
    void falhaDeVersaoNaEdicaoDoPerfil_deveResponder409SemDetalheInterno() throws Exception {
        when(organizacaoService.atualizarMinha(any(), any()))
                .thenThrow(new ObjectOptimisticLockingFailureException(Organizacao.class, 30L));
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Maria Souza', 'maria@exemplo.com', ?, '1990-05-10', 'ORGANIZACAO', true, NOW())", "x".repeat(60));
        long responsavel = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'maria@exemplo.com'", Long.class);
        Cookie sessao = new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(responsavel).getValue());

        String corpo = mvc.perform(put("/api/organizacoes/minha").cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\": \"Coletivo Travessia\", \"descricao\": \"Oficinas gratuitas de inclusão digital para adultos.\", "
                        + "\"cidade\": \"Recife\", \"uf\": \"PE\", \"link\": \"https://exemplo.org\"}"))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Os dados da organização mudaram. Confira de novo."))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
        assertThat(corpo).doesNotContain("Organizacao", "br.com", "optimistic", "identifier");
    }

    // ---------- Fase 7: corpo ilegível com caminho e a linha do 500 (RNF-03 / CA-1, RS-23, RS-33, FV-4, FV-5, FV-7) ----------

    private static final String[] DA_BIBLIOTECA = {"LocalDate", "tools.jackson", "java.", "Exception", "Integer", "String"};

    private static Map<String, Object> corpoDeOportunidade() {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("titulo", "Curso gratuito de informática básica");
        corpo.put("descricao", "Aulas gratuitas de computador para quem nunca usou um, em grupos pequenos.");
        corpo.put("categoriaId", 1);
        corpo.put("publicoPrioritario", "PESSOAS_50_MAIS");
        corpo.put("modalidade", "PRESENCIAL");
        corpo.put("cidade", "Recife");
        corpo.put("uf", "PE");
        corpo.put("local", "Rua da Aurora, 100 — Boa Vista");
        corpo.put("inicio", LocalDate.now().plusDays(35) + "T14:00:00");
        corpo.put("prazo", LocalDate.now().plusDays(30).toString());
        corpo.put("vagas", 30);
        corpo.put("link", null);
        return corpo;
    }

    private Cookie sessaoDaOrganizacao() {
        return sessaoPorToken(gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "ORGANIZACAO"));
    }

    static Stream<Arguments> valoresIlegiveis() {
        return Stream.of(
                Arguments.of("POST /api/usuarios", "dataNascimento", "2026-02-30"),
                Arguments.of("POST /api/usuarios", "dataNascimento", "31/12/2000"),
                Arguments.of("POST /api/usuarios", "dataNascimento", "+1000000000-01-01"),
                Arguments.of("POST /api/usuarios", "nome", Map.of("primeiro", "Maria")),
                Arguments.of("POST /api/organizacoes", "responsavel.dataNascimento", "31/12/2000"),
                Arguments.of("POST /api/oportunidades", "inicio", "2026-02-30T10:00"),
                Arguments.of("POST /api/oportunidades", "vagas", "trinta"),
                Arguments.of("PUT /api/oportunidades/{id}", "inicio", "+1000000000-01-01T00:00"));
    }

    @ParameterizedTest(name = "{0}, {1} = {2}")
    @MethodSource("valoresIlegiveis")
    @DisplayName("RNF-03 / CA-1, RS-23: valor ilegível no tipo do campo responde 400 no campo")
    void valorIlegivel_deveResponder400NoCampo(String operacao, String campo, Object valor) throws Exception {
        MockHttpServletRequestBuilder pedido = switch (operacao) {
            case "POST /api/usuarios" -> {
                Map<String, Object> corpo = corpoDeCadastro("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "1990-05-10");
                corpo.put(campo, valor);
                yield post("/api/usuarios").content(json(corpo));
            }
            case "POST /api/organizacoes" -> {
                Map<String, Object> responsavel = corpoDeCadastro("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "1990-05-10");
                responsavel.put("dataNascimento", valor);
                Map<String, Object> corpo = new LinkedHashMap<>();
                corpo.put("responsavel", responsavel);
                corpo.put("organizacao", Map.of("nome", "Coletivo Travessia", "descricao", "Oficinas gratuitas de leitura e escrita.",
                        "cidade", "Recife", "uf", "PE"));
                yield post("/api/organizacoes").content(json(corpo));
            }
            case "POST /api/oportunidades" -> {
                Map<String, Object> corpo = corpoDeOportunidade();
                corpo.put(campo, valor);
                yield post("/api/oportunidades").cookie(sessaoDaOrganizacao()).content(json(corpo));
            }
            default -> {
                Map<String, Object> corpo = corpoDeOportunidade();
                corpo.put(campo, valor);
                yield put("/api/oportunidades/{id}", 42L).cookie(sessaoDaOrganizacao()).content(json(corpo));
            }
        };

        MvcResult resultado = mvc.perform(pedido.with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Um ou mais campos estão inválidos."))
                .andReturn();

        String corpo = resultado.getResponse().getContentAsString(StandardCharsets.UTF_8);
        Map<String, Object> campos = JsonPath.read(corpo, "$.campos");
        assertThat(campos).containsExactly(Map.entry(campo, "Valor inválido."));
        assertThat(corpo).doesNotContain(DA_BIBLIOTECA);
        if (valor instanceof String texto) {
            assertThat(corpo).doesNotContain(texto);
        }
        // a leitura falha antes do controller: nada é criado nem alterado
        verify(usuarioService, never()).cadastrarCidadao(any());
        verify(organizacaoService, never()).cadastrar(any());
        verifyNoInteractions(oportunidadeService);
    }

    @Test
    @DisplayName("RS-23: o erro num item de lista sai na chave da lista (FV-4)")
    void itemIlegivelNaLista_deveSairNaChaveDaLista() throws Exception {
        Cookie admin = sessaoPorToken(gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", "Tsugira#2026a", "ADMIN"));

        String corpo = mvc.perform(post("/api/organizacoes/{id}/aprovacao", 30L).cookie(admin).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"conferencias\": [\"CONTATO\", {\"valor\": \"REDES\"}], "
                        + "\"observacao\": \"Telefone e e-mail conferidos.\", \"versao\": 0}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.conferencias").value("Valor inválido."))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        Map<String, Object> campos = JsonPath.read(corpo, "$.campos");
        assertThat(campos).containsOnlyKeys("conferencias");
        assertThat(corpo).doesNotContain(DA_BIBLIOTECA).doesNotContain("REDES", "[1]", "conferencias[");
        verifyNoInteractions(organizacaoService);
    }

    @Test
    @DisplayName("RS-23: JSON malformado continua no 400 genérico, sem campos (FV-5)")
    void jsonMalformado_deveContinuarNo400Generico() throws Exception {
        for (String corpoEnviado : List.of("{\"nome\": \"Maria\", \"dataNascimento\": ", "", "[]")) {
            String corpo = mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                    .contentType(MediaType.APPLICATION_JSON).content(corpoEnviado))
                    .andExpect(status().isBadRequest())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.detail").value("A requisição está inválida."))
                    .andExpect(jsonPath("$.campos").doesNotExist())
                    .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

            assertThat(corpo).as("corpo enviado: %s", corpoEnviado).doesNotContain(DETALHES_INTERNOS);
        }
        verify(usuarioService, never()).cadastrarCidadao(any());
    }

    @Test
    @ExtendWith(OutputCaptureExtension.class)
    @DisplayName("RS-33: a linha do 500 tem só o método, o padrão da rota e a classe da exceção")
    void erroInesperado_deveEscreverSoMetodoPadraoEClasse(CapturedOutput saida) throws Exception {
        when(oportunidadeService.atualizar(any(), any(), any()))
                .thenThrow(new IllegalStateException("falha ao gravar para rita.alves@exemplo.com"));
        Cookie sessao = sessaoDaOrganizacao();
        int marca = saida.getAll().length();

        mvc.perform(put("/api/oportunidades/{id}", 987654L).queryParam("texto", "consulta-de-teste").cookie(sessao)
                .with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content(json(corpoDeOportunidade())))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.detail").value("Ocorreu um erro inesperado. Tente de novo mais tarde."));

        String log = saida.getAll().substring(marca);
        assertThat(log.lines().filter(linha -> linha.contains("IllegalStateException")))
                .as("uma linha do 500, com o método, o padrão e a classe")
                .singleElement().satisfies(linha -> assertThat(linha).contains("PUT", "/api/oportunidades/{id}"));
        assertThat(log).doesNotContain("987654", "consulta-de-teste", "rita.alves@exemplo.com", "falha ao gravar", "\tat ");
    }

    @Test
    @ExtendWith(OutputCaptureExtension.class)
    @DisplayName("RS-33: sem rota escolhida, a linha do 500 diz sem rota (FV-7)")
    void erroInesperadoSemRota_deveEscreverSemRotaEAClasse(CapturedOutput saida) {
        // requisição sem o atributo do padrão da rota: o erro veio antes de o mapeamento ser escolhido (num filtro)
        MockHttpServletRequest requisicao = new MockHttpServletRequest("DELETE", "/api/oportunidades/987654");
        requisicao.setQueryString("texto=consulta-de-teste");
        int marca = saida.getAll().length();

        ProblemDetail resposta = new ApiExceptionHandler().tratarErroInesperado(
                new IllegalStateException("falha ao gravar para rita.alves@exemplo.com"), requisicao);

        assertThat(resposta.getStatus()).isEqualTo(500);
        assertThat(resposta.getDetail()).isEqualTo("Ocorreu um erro inesperado. Tente de novo mais tarde.");
        String log = saida.getAll().substring(marca);
        assertThat(log.lines().filter(linha -> linha.contains("IllegalStateException")))
                .as("uma linha do 500, com sem rota e a classe")
                .singleElement().satisfies(linha -> assertThat(linha).contains("sem rota").doesNotContain("DELETE"));
        assertThat(log).doesNotContain("987654", "/api/oportunidades", "consulta-de-teste", "rita.alves@exemplo.com",
                "falha ao gravar", "\tat ");
    }

}
