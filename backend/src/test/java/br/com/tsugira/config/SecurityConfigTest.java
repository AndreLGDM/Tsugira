package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MvcResult;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.TesteDeIntegracao;

/** A cadeia de segurança em toda requisição (transversal-cadeia-de-seguranca.md). */
class SecurityConfigTest extends TesteDeIntegracao {

    private static final String EMAIL = "maria@exemplo.com";
    private static final String SENHA = "Tsugira#2026a";

    private static String base64Url(String texto) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(texto.getBytes(StandardCharsets.UTF_8));
    }

    private static String assinarHs256(String cabecalhoEClaims, byte[] chave) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(chave, "HmacSHA256"));
        return Base64.getUrlEncoder().withoutPadding()
                .encodeToString(mac.doFinal(cabecalhoEClaims.getBytes(StandardCharsets.US_ASCII)));
    }

    private static String jwt(long id, Instant emitidoEm, Instant venceEm, byte[] chave) throws Exception {
        String conteudo = base64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}") + "." + base64Url(
                "{\"sub\":\"" + id + "\",\"iat\":" + emitidoEm.getEpochSecond() + ",\"exp\":" + venceEm.getEpochSecond() + "}");
        return conteudo + "." + assinarHs256(conteudo, chave);
    }

    /**
     * Token válido para o id, assinado pelo teste com a chave do ambiente. Usa o relógio de teste,
     * que nunca fica atrás do relógio do sistema: vale para qualquer um dos dois.
     */
    private String jwtValido(long id) throws Exception {
        Instant agora = relogio.instant();
        return jwt(id, agora, agora.plusSeconds(1800), chaveJwtEmBytes());
    }

    private String tokenInvalido(String tipo, long id, long outroId) throws Exception {
        Instant agora = relogio.instant();
        return switch (tipo) {
            case "adulterado" -> {
                String[] partes = jwtValido(id).split("\\.");
                String claimsTrocadas = base64Url("{\"sub\":\"" + outroId + "\",\"iat\":" + agora.getEpochSecond()
                        + ",\"exp\":" + agora.plusSeconds(1800).getEpochSecond() + "}");
                yield partes[0] + "." + claimsTrocadas + "." + partes[2];
            }
            case "assinado com outra chave" -> jwt(id, agora, agora.plusSeconds(1800),
                    textoAleatorio(48).getBytes(StandardCharsets.UTF_8));
            case "alg none" -> base64Url("{\"alg\":\"none\"}") + "." + base64Url("{\"sub\":\"" + id + "\",\"iat\":"
                    + agora.getEpochSecond() + ",\"exp\":" + agora.plusSeconds(1800).getEpochSecond() + "}") + ".";
            case "malformado" -> "isto-nao-e-um-jwt";
            // vencido há mais de 60 segundos, a tolerância padrão do validador
            // o relógio do sistema é o mais atrasado dos dois: vencido para qualquer um deles
            case "vencido" -> jwt(id, Instant.now().minusSeconds(1800 + 120), Instant.now().minusSeconds(120),
                    chaveJwtEmBytes());
            default -> throw new IllegalArgumentException(tipo);
        };
    }

    // ---------- RS-08: CSRF ----------

    @Test
    @DisplayName("RS-08: a primeira resposta, 200 ou 401, traz o cookie XSRF-TOKEN (401 sem sessão)")
    void primeiraResposta_deveTrazerCookieXsrf_mesmoEm401() throws Exception {
        MvcResult resultado = mvc.perform(get("/api/usuarios/eu"))
                .andExpect(status().isUnauthorized()).andReturn();

        String xsrf = setCookie(resultado, "XSRF-TOKEN");
        assertThat(xsrf).isNotNull();
        assertThat(valorDoCookie(xsrf)).isNotBlank();
        assertThat(xsrf).doesNotContainIgnoringCase("HttpOnly");
    }

    @Test
    @DisplayName("RS-08, RS-24: o cookie XSRF-TOKEN sai sempre Secure, sem depender de HTTPS no pedido nem de cabeçalhos encaminhados (o SameSite, que o MockMvc não escreve, é conferido no pedido HTTP real)")
    void cookieXsrf_deveSairSecure_semHttpsNoPedido() throws Exception {
        MvcResult resultado = mvc.perform(get("/api/categorias").header("X-Forwarded-Proto", "http"))
                .andExpect(status().isOk()).andReturn();

        String xsrf = setCookie(resultado, "XSRF-TOKEN");
        assertThat(xsrf).isNotNull().contains("Secure", "Path=/").doesNotContainIgnoringCase("HttpOnly");
    }

    @Test
    @DisplayName("RS-08: a primeira resposta, 200 ou 401, traz o cookie XSRF-TOKEN (200 com sessão)")
    void primeiraResposta_deveTrazerCookieXsrf_tambemEm200() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        Cookie sessao = entrar(EMAIL, SENHA);

        MvcResult resultado = mvc.perform(get("/api/usuarios/eu").cookie(sessao))
                .andExpect(status().isOk()).andReturn();

        assertThat(setCookie(resultado, "XSRF-TOKEN")).isNotNull();
    }

    @Test
    @DisplayName("RS-08: o token do cookie XSRF-TOKEN, devolvido no cabeçalho X-XSRF-TOKEN, libera a escrita")
    void escrita_deveSerAceita_comTokenCsrfObtidoNoGet() throws Exception {
        MvcResult primeira = mvc.perform(get("/api/usuarios/eu")).andReturn();
        String token = valorDoCookie(setCookie(primeira, "XSRF-TOKEN"));

        mvc.perform(post("/api/usuarios").cookie(new Cookie("XSRF-TOKEN", token)).header("X-XSRF-TOKEN", token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", EMAIL, SENHA, "1990-05-10"))))
                .andExpect(status().isCreated());
    }

    @Test
    @DisplayName("RS-08: cabeçalho X-XSRF-TOKEN diferente do cookie responde 403 e nada muda")
    void escrita_deveResponder403_quandoCabecalhoCsrfDiferenteDoCookie() throws Exception {
        mvc.perform(post("/api/usuarios").cookie(new Cookie("XSRF-TOKEN", "valor-do-cookie"))
                .header("X-XSRF-TOKEN", "outro-valor")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", EMAIL, SENHA, "1990-05-10"))))
                .andExpect(status().isForbidden());

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RS-08: POST sem token CSRF responde 403 e nada muda (cadastro)")
    void post_deveResponder403_semTokenCsrf() throws Exception {
        mvc.perform(post("/api/usuarios").contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", EMAIL, SENHA, "1990-05-10"))))
                .andExpect(status().isForbidden());

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RS-08: POST sem token CSRF responde 403 e nada muda (login: nenhum cookie de sessão)")
    void login_deveResponder403_semTokenCsrf() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);

        MvcResult resultado = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("email", EMAIL, "senha", SENHA))))
                .andExpect(status().isForbidden()).andReturn();

        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).isNull();
    }

    @Test
    @DisplayName("RS-08: POST sem token CSRF responde 403 e nada muda (sair: o cookie de sessão não é apagado)")
    void logout_deveResponder403_semTokenCsrf() throws Exception {
        MvcResult resultado = mvc.perform(post("/api/auth/logout"))
                .andExpect(status().isForbidden()).andReturn();

        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).isNull();
    }

    @Test
    @DisplayName("RS-08: PUT sem token CSRF responde 403 e nada muda")
    void put_deveResponder403_semTokenCsrf() throws Exception {
        long id = cadastrar("Maria Souza", EMAIL, SENHA);
        Cookie sessao = entrar(EMAIL, SENHA);

        mvc.perform(put("/api/usuarios/eu").cookie(sessao).contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("nome", "Maria Souza Lima"))))
                .andExpect(status().isForbidden());

        assertThat(jdbc.queryForObject("SELECT nome FROM usuario WHERE id = ?", String.class, id)).isEqualTo("Maria Souza");
    }

    @Test
    @DisplayName("RS-08: remoção de categoria sem token CSRF responde 403 e nada muda")
    void remocao_deveResponder403_semTokenCsrf() throws Exception {
        long categorias = jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class);
        long umaCategoria = jdbc.queryForObject("SELECT MIN(id) FROM categoria", Long.class);

        mvc.perform(post("/api/categorias/{id}/remocao", umaCategoria).contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("motivo", "Tema já coberto por Empreendedorismo.")))).andExpect(status().isForbidden());

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class)).isEqualTo(categorias);
    }

    // ---------- RS-05, RS-06, RS-07: sessão ----------

    @ParameterizedTest(name = "token {0}")
    @ValueSource(strings = {"adulterado", "assinado com outra chave", "alg none", "malformado", "vencido"})
    @DisplayName("RS-05: responde 401 para token adulterado, assinado com outra chave, com alg none, malformado ou vencido")
    void rotaProtegida_deveResponder401_quandoTokenInvalido(String tipo) throws Exception {
        long id = cadastrar("Maria Souza", EMAIL, SENHA);
        long outroId = cadastrar("João Lima", "joao@exemplo.com", SENHA);

        mvc.perform(get("/api/usuarios/eu").cookie(new Cookie(COOKIE_DE_SESSAO, tokenInvalido(tipo, id, outroId))))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    @DisplayName("RS-05: token válido assinado com a chave do ambiente autentica (controle dos casos de 401)")
    void rotaProtegida_deveResponder200_quandoTokenValido() throws Exception {
        long id = cadastrar("Maria Souza", EMAIL, SENHA);

        mvc.perform(get("/api/usuarios/eu").cookie(new Cookie(COOKIE_DE_SESSAO, jwtValido(id))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id));
    }

    @Test
    @DisplayName("RS-07: 401 de sessão inválida apaga o cookie")
    void rotaProtegida_deveApagarCookie_quandoSessaoInvalida() throws Exception {
        long id = cadastrar("Maria Souza", EMAIL, SENHA);

        MvcResult resultado = mvc.perform(get("/api/usuarios/eu")
                .cookie(new Cookie(COOKIE_DE_SESSAO, tokenInvalido("vencido", id, id))))
                .andExpect(status().isUnauthorized()).andReturn();

        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).isNotNull().contains("Max-Age=0", "Path=/api");
    }

    @Test
    @DisplayName("RS-07: token no cabeçalho Authorization não autentica")
    void rotaProtegida_deveResponder401_quandoTokenNoCabecalhoAuthorization() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        String jwt = valorDoCookie(setCookie(postarLogin(EMAIL, SENHA), COOKIE_DE_SESSAO));

        mvc.perform(get("/api/usuarios/eu").header(HttpHeaders.AUTHORIZATION, "Bearer " + jwt))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("RS-06: token válido de usuário desativado responde 401 e apaga o cookie")
    void rotaProtegida_deveResponder401_quandoUsuarioDesativado() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        Cookie sessao = entrar(EMAIL, SENHA);
        jdbc.update("UPDATE usuario SET ativo = false WHERE email = ?", EMAIL);

        MvcResult resultado = mvc.perform(get("/api/usuarios/eu").cookie(sessao))
                .andExpect(status().isUnauthorized()).andReturn();

        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).contains("Max-Age=0");
    }

    @Test
    @DisplayName("RS-06: token válido de usuário excluído responde 401 e apaga o cookie")
    void rotaProtegida_deveResponder401_quandoUsuarioExcluido() throws Exception {
        long id = cadastrar("Maria Souza", EMAIL, SENHA);
        Cookie sessao = entrar(EMAIL, SENHA);
        jdbc.update("DELETE FROM usuario WHERE id = ?", id);

        MvcResult resultado = mvc.perform(get("/api/usuarios/eu").cookie(sessao))
                .andExpect(status().isUnauthorized()).andReturn();

        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).contains("Max-Age=0");
    }

    // ---------- RS-09: lista fechada de operações públicas ----------

    @Test
    @DisplayName("RF-06 / CA-1, RS-09: visitante em operação protegida (criar inscrição) recebe 401")
    void operacaoProtegida_deveResponder401_quandoVisitante() throws Exception {
        mvc.perform(post("/api/inscricoes").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"oportunidadeId\":1}"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    @DisplayName("RS-09: a operação pública é um par verbo e caminho: GET /api/usuarios responde 401 sem sessão")
    void mesmoCaminhoComOutroVerbo_deveExigirSessao() throws Exception {
        mvc.perform(get("/api/usuarios")).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("RS-09: operação pública ignora o cookie de sessão inválido (ADR-016)")
    void operacaoPublica_deveIgnorarCookieDeSessaoInvalido() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .cookie(new Cookie(COOKIE_DE_SESSAO, "token.vencido.invalido"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", EMAIL, SENHA, "1990-05-10"))))
                .andExpect(status().isCreated());
    }

    @ParameterizedTest(name = "GET {0}")
    @ValueSource(strings = {"/api/rota-que-nao-existe", "/rota-fora-da-api"})
    @DisplayName("RS-09: rota desconhecida, sob /api ou fora dele, responde 401 sem sessão")
    void rotaDesconhecida_deveResponder401_semSessao(String caminho) throws Exception {
        mvc.perform(get(caminho))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    @DisplayName("RS-09, ADR-023: fora do perfil dev, GET /v3/api-docs responde 401")
    void contratoOpenApi_deveResponder401_foraDoPerfilDev() throws Exception {
        mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    @DisplayName("RS-09: GET /api/categorias é público e ignora o cookie de sessão inválido; POST no mesmo caminho exige sessão (UC-09)")
    void listaDeCategorias_deveSerPublica() throws Exception {
        mvc.perform(get("/api/categorias")).andExpect(status().isOk());
        mvc.perform(get("/api/categorias").cookie(new Cookie(COOKIE_DE_SESSAO, "token.vencido.invalido")))
                .andExpect(status().isOk());
        mvc.perform(post("/api/categorias").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\": \"Educação financeira\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("RS-09: busca e detalhe de oportunidade são públicos e ignoram o cookie inválido; POST e PUT nos mesmos caminhos exigem sessão (UC-10, UC-11, UC-15, UC-17)")
    void leiturasDeOportunidade_devemSerPublicas() throws Exception {
        Cookie invalido = new Cookie(COOKIE_DE_SESSAO, "token.vencido.invalido");
        mvc.perform(get("/api/oportunidades").cookie(invalido)).andExpect(status().isOk());
        // busca ampliada (BA-3): sem as sugestões de cidade, o caminho cai no par público do detalhe, com id que não é número
        mvc.perform(get("/api/oportunidades/cidades").param("termo", "Re").cookie(invalido)).andExpect(status().isBadRequest());
        // sem oportunidade gravada, o detalhe público chega ao controller e responde 404, não 401
        mvc.perform(get("/api/oportunidades/{id}", 999_999_999L).cookie(invalido)).andExpect(status().isNotFound());
        mvc.perform(post("/api/oportunidades").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(put("/api/oportunidades/{id}", 1L).with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/oportunidades/{id}/remocao", 1L).with(comTokenCsrf())).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"POST /api/inscricoes CIDADAO", "GET /api/inscricoes/minhas CIDADAO",
            "PUT /api/inscricoes/999999999 CIDADAO", "DELETE /api/inscricoes/999999999 CIDADAO",
            "GET /api/inscricoes?oportunidadeId=999999999 ORGANIZACAO", "PUT /api/inscricoes/999999999/status ORGANIZACAO"})
    @DisplayName("RS-10: as rotas de inscrição só aceitam o perfil de cada uma")
    void rotasDeInscricao_devemAceitarSoOPerfilDeCadaUma(String caso) throws Exception {
        String[] partes = caso.split(" ");
        long cidadao = inserirComPerfil("cidadao.rs10@exemplo.com", "CIDADAO");
        long organizacao = inserirComPerfil("organizacao.rs10@exemplo.com", "ORGANIZACAO");
        long admin = inserirComPerfil("admin.rs10@exemplo.com", "ADMIN");
        Map<String, Long> porPerfil = Map.of("CIDADAO", cidadao, "ORGANIZACAO", organizacao, "ADMIN", admin);

        for (Map.Entry<String, Long> perfil : porPerfil.entrySet()) {
            MvcResult resultado = mvc.perform(request(HttpMethod.valueOf(partes[0]), partes[1])
                    .cookie(new Cookie(COOKIE_DE_SESSAO, jwtValido(perfil.getValue()))).with(comTokenCsrf())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"oportunidadeId\":999999999,\"mensagem\":\"Quero participar.\",\"status\":\"ACEITA\"}"))
                    .andReturn();
            int status = resultado.getResponse().getStatus();
            if (perfil.getKey().equals(partes[2])) {
                assertThat(status).as(perfil.getKey()).isNotIn(401, 403);
            } else {
                assertThat(status).as(perfil.getKey()).isEqualTo(403);
            }
        }
    }

    private long inserirComPerfil(String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Pessoa Fictícia', ?, ?, ?, ?, true, NOW())",
                email, "x".repeat(60), "ADMIN".equals(perfil) ? null : "1990-05-10", perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    @ParameterizedTest(name = "GET {0}")
    @ValueSource(strings = {"/v3/api-docs.yaml", "/v3/api-docs/swagger-config", "/swagger-ui/index.html"})
    @DisplayName("RS-09: as demais rotas do springdoc respondem 401 no perfil padrão (ADR-023)")
    void demaisRotasDoSpringdoc_devemResponder401_noPerfilPadrao(String caminho) throws Exception {
        mvc.perform(get(caminho)).andExpect(status().isUnauthorized());
    }

    // ---------- RS-23, RS-24, RS-25 ----------

    @Test
    @DisplayName("RS-23: 401 e 403 da cadeia saem no formato padrão, sem detalhe interno")
    void errosDaCadeia_devemSairEmProblemJson() throws Exception {
        String corpo401 = mvc.perform(get("/api/usuarios/eu"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(401))
                .andReturn().getResponse().getContentAsString();
        String corpo403 = mvc.perform(post("/api/auth/logout"))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(403))
                .andReturn().getResponse().getContentAsString();

        for (String corpo : List.of(corpo401, corpo403)) {
            assertThat(corpo).doesNotContain("trace", "exception", "java.", "org.springframework");
        }
    }

    @Test
    @DisplayName("RS-24: a consulta prévia da origem configurada é aceita com credenciais")
    void preflight_deveSerAceito_paraOrigemDoFrontend() throws Exception {
        mvc.perform(options("/api/usuarios")
                .header(HttpHeaders.ORIGIN, ORIGEM_DO_FRONTEND)
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, ORIGEM_DO_FRONTEND))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true"));
    }

    @Test
    @DisplayName("RS-24: a consulta prévia de outra origem é recusada")
    void preflight_deveSerRecusado_paraOutraOrigem() throws Exception {
        mvc.perform(options("/api/usuarios")
                .header(HttpHeaders.ORIGIN, "http://site-malicioso.example")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    private long contarCategorias() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class);
    }

    @Test
    @DisplayName("RS-24: POST de outra origem é recusado mesmo com X-Forwarded-Host forjado")
    void post_deOutraOrigem_deveSerRecusado_mesmoComCabecalhosEncaminhadosForjados() throws Exception {
        long admin = gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", "Tsugira#2026a", "ADMIN");
        long antes = contarCategorias();

        mvc.perform(post("/api/categorias").cookie(sessaoPorToken(admin)).with(comTokenCsrf())
                        .header(HttpHeaders.ORIGIN, "https://site-falso.example")
                        .header("X-Forwarded-Host", "site-falso.example")
                        .header("X-Forwarded-Proto", "https")
                        .header("Forwarded", "host=site-falso.example;proto=https")
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("nome", "Finanças pessoais"))))
                .andExpect(status().isForbidden());
        assertThat(contarCategorias()).isEqualTo(antes);

        // controle: a origem configurada, com os mesmos cabeçalhos forjados, é aceita
        mvc.perform(post("/api/categorias").cookie(sessaoPorToken(admin)).with(comTokenCsrf())
                        .header(HttpHeaders.ORIGIN, ORIGEM_DO_FRONTEND)
                        .header("X-Forwarded-Host", "site-falso.example")
                        .header("X-Forwarded-Proto", "https")
                        .header("Forwarded", "host=site-falso.example;proto=https")
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("nome", "Finanças pessoais"))))
                .andExpect(status().isCreated());
        assertThat(contarCategorias()).isEqualTo(antes + 1);
    }

    @Test
    @DisplayName("RS-25: as respostas trazem os cabeçalhos de segurança padrão (resposta pública)")
    void respostaPublica_deveTrazerCabecalhosDeSeguranca() throws Exception {
        mvc.perform(post("/api/auth/logout").with(comTokenCsrf()))
                .andExpect(status().isNoContent())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("no-store")));
    }

    @Test
    @DisplayName("RS-25: as respostas trazem os cabeçalhos de segurança padrão (resposta protegida)")
    void respostaProtegida_deveTrazerCabecalhosDeSeguranca() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        Cookie sessao = entrar(EMAIL, SENHA);

        mvc.perform(get("/api/usuarios/eu").cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("no-store")));
    }

    // ---------- RS-09 e RS-11 no perfil dev (ADR-023) ----------

    @Nested
    @ActiveProfiles("dev")
    class NoPerfilDev extends TesteDeIntegracao {

        @Test
        @DisplayName("RS-09: no perfil dev, a interface do Swagger é pública e envia o token CSRF")
        void interfaceDoSwagger_deveSerPublicaComCsrf_noPerfilDev() throws Exception {
            mvc.perform(get("/swagger-ui/index.html")).andExpect(status().isOk());
            mvc.perform(get("/v3/api-docs/swagger-config")).andExpect(status().isOk());
            mvc.perform(get("/swagger-ui/swagger-initializer.js"))
                    .andExpect(status().isOk())
                    .andExpect(content().string(containsString("X-XSRF-TOKEN")));
            mvc.perform(get("/v3/api-docs.yaml")).andExpect(status().isUnauthorized());
        }

        @Test
        @DisplayName("ADR-023: no perfil dev, GET /v3/api-docs responde 200")
        void contratoOpenApi_deveSerPublico_noPerfilDev() throws Exception {
            mvc.perform(get("/v3/api-docs"))
                    .andExpect(status().isOk())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
        }

        @Test
        @DisplayName("RS-11, ADR-023: no perfil dev, o contrato documenta GET /api/usuarios/eu e nenhuma operação mostra usuarioId como parâmetro")
        void contratoOpenApi_naoDeveMostrarUsuarioIdComoParametro() throws Exception {
            String contrato = mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString();

            Map<String, Object> caminhos = JsonPath.read(contrato, "$.paths");
            assertThat(caminhos).containsKeys("/api/usuarios", "/api/usuarios/eu", "/api/auth/login", "/api/auth/logout");
            List<String> parametros = JsonPath.read(contrato, "$..parameters[*].name");
            assertThat(parametros).doesNotContain("usuarioId");
        }
    }
}
