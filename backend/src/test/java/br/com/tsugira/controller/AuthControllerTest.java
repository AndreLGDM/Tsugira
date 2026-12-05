package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.HashMap;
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
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.web.servlet.MvcResult;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.RemetenteSimulado;
import br.com.tsugira.ServicoDeSenhasVazadasSimulado;
import br.com.tsugira.TesteDeIntegracao;

@ExtendWith(OutputCaptureExtension.class)
class AuthControllerTest extends TesteDeIntegracao {

    private static final String EMAIL = "maria@exemplo.com";
    private static final String SENHA = "Tsugira#2026a";
    private static final String CREDENCIAIS_INVALIDAS = "E-mail ou senha incorretos. Confira os dados e tente de novo.";
    private static final String MUITAS_TENTATIVAS = "Muitas tentativas. Aguarde 15 minutos e tente de novo.";

    private void assertCredenciaisInvalidas(MvcResult resultado) throws Exception {
        assertThat(resultado.getResponse().getStatus()).isEqualTo(401);
        assertThat(resultado.getResponse().getContentType()).startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        assertThat((String) com.jayway.jsonpath.JsonPath.read(resultado.getResponse().getContentAsString(), "$.detail"))
                .isEqualTo(CREDENCIAIS_INVALIDAS);
        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).isNull();
    }

    // ---------- POST /api/auth/login (UC-03) ----------

    @Test
    @DisplayName("RF-04 / CA-1, RS-22: login certo responde 200 com o resumo, sem senha, sem data de nascimento e sem token")
    void login_deveResponder200ComResumo_quandoCredenciaisCorretas() throws Exception {
        long id = cadastrar("Maria Souza", EMAIL, SENHA);

        MvcResult resultado = postarLogin(EMAIL, SENHA);

        assertThat(resultado.getResponse().getStatus()).isEqualTo(200);
        String corpo = resultado.getResponse().getContentAsString();
        assertThat(((Number) com.jayway.jsonpath.JsonPath.read(corpo, "$.id")).longValue()).isEqualTo(id);
        assertThat((String) com.jayway.jsonpath.JsonPath.read(corpo, "$.nome")).isEqualTo("Maria Souza");
        assertThat((String) com.jayway.jsonpath.JsonPath.read(corpo, "$.email")).isEqualTo(EMAIL);
        assertThat((String) com.jayway.jsonpath.JsonPath.read(corpo, "$.perfil")).isEqualTo("CIDADAO");
        assertThat((Boolean) com.jayway.jsonpath.JsonPath.read(corpo, "$.ativo")).isTrue();
        assertThat(corpo).doesNotContain("senha", "dataNascimento", "$2", "token");
        String jwt = valorDoCookie(setCookie(resultado, COOKIE_DE_SESSAO));
        assertThat(corpo).doesNotContain(jwt);
    }

    @Test
    @DisplayName("RS-07: login devolve o token só em cookie HttpOnly, Secure e SameSite=Strict")
    void login_deveGravarCookieDeSessaoSeguro() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);

        String cookie = setCookie(postarLogin(EMAIL, SENHA), COOKIE_DE_SESSAO);

        assertThat(cookie).isNotNull();
        assertThat(valorDoCookie(cookie)).isNotBlank();
        assertThat(cookie).contains("HttpOnly", "Secure", "SameSite=Strict", "Path=/api", "Max-Age=1800");
    }

    @Test
    @DisplayName("RF-04 / CA-2, RS-03: senha errada responde 401 com \"E-mail ou senha incorretos. Confira os dados e tente de novo.\"")
    void login_deveResponder401_quandoSenhaErrada() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);

        assertCredenciaisInvalidas(postarLogin(EMAIL, "errada123"));
    }

    @Test
    @DisplayName("RF-04 / CA-3, RS-03: e-mail sem conta responde o mesmo 401")
    void login_deveResponder401_quandoEmailSemConta() throws Exception {
        assertCredenciaisInvalidas(postarLogin("ninguem@exemplo.com", SENHA));
    }

    @Test
    @DisplayName("RF-04 / CA-4, RS-03: conta desativada com a senha correta responde 401 e não entra")
    void login_deveResponder401_quandoContaDesativada() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        jdbc.update("UPDATE usuario SET ativo = false WHERE email = ?", EMAIL);

        assertCredenciaisInvalidas(postarLogin(EMAIL, SENHA));
    }

    @Test
    @DisplayName("RS-03: login responde igual para e-mail inexistente, senha errada e conta desativada")
    void login_deveResponderCorposIguais_paraAsTresRecusas() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        cadastrar("João Lima", "joao@exemplo.com", SENHA);
        jdbc.update("UPDATE usuario SET ativo = false WHERE email = ?", "joao@exemplo.com");

        MvcResult inexistente = postarLogin("ninguem@exemplo.com", SENHA);
        MvcResult senhaErrada = postarLogin(EMAIL, "errada123");
        MvcResult desativada = postarLogin("joao@exemplo.com", SENHA);

        assertCredenciaisInvalidas(inexistente);
        assertThat(senhaErrada.getResponse().getStatus()).isEqualTo(401);
        assertThat(desativada.getResponse().getStatus()).isEqualTo(401);
        assertThat(senhaErrada.getResponse().getContentAsString()).isEqualTo(inexistente.getResponse().getContentAsString());
        assertThat(desativada.getResponse().getContentAsString()).isEqualTo(inexistente.getResponse().getContentAsString());
    }

    @Test
    @DisplayName("RS-03: senha acima de 72 bytes no login responde 401, com o mesmo corpo (ADR-022)")
    void login_deveResponder401_quandoSenhaAcimaDe72Bytes() throws Exception {
        String senha72Bytes = "Aa1!" + "b".repeat(68);
        cadastrar("Maria Souza", EMAIL, senha72Bytes);
        MvcResult referencia = postarLogin("ninguem@exemplo.com", SENHA);

        MvcResult resultado = postarLogin(EMAIL, senha72Bytes + "a");

        assertCredenciaisInvalidas(resultado);
        assertThat(resultado.getResponse().getContentAsString()).isEqualTo(referencia.getResponse().getContentAsString());
        assertThat(postarLogin(EMAIL, senha72Bytes).getResponse().getStatus()).isEqualTo(200);
    }

    /** Grava a conta direto no banco, como uma conta criada antes do PR de senhas (RF-04 / CA-10). */
    private void gravarContaAntiga(String email, String hash) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Maria Souza', ?, ?, '1990-05-10', 'CIDADAO', true, NOW())", email, hash);
    }

    private String hashGravado(String email) {
        return jdbc.queryForObject("SELECT senha FROM usuario WHERE email = ?", String.class, email);
    }

    @Test
    @DisplayName("RS-01: senha guardada com custo 10 continua entrando, e o hash no banco não muda")
    void login_deveResponder200SemRegravarHash_quandoHashDeCusto10() throws Exception {
        String hashCusto10 = new BCryptPasswordEncoder(10).encode(SENHA);
        gravarContaAntiga(EMAIL, hashCusto10);

        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(200);

        assertThat(hashGravado(EMAIL)).isEqualTo(hashCusto10);
    }

    @Test
    @DisplayName("RS-02, RS-03, RF-04 / CA-10: no login, senha antiga sem símbolo continua entrando")
    void login_deveResponder200_quandoSenhaAntigaSemMaiusculaNemSimbolo() throws Exception {
        gravarContaAntiga(EMAIL, new BCryptPasswordEncoder(10).encode("abcdefg1"));

        assertThat(postarLogin(EMAIL, "abcdefg1").getResponse().getStatus()).isEqualTo(200);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Ação2026#", "Tsugirá#2026", "Tsugira 2026!", "Tsugira#2026€"})
    @DisplayName("RS-02, RS-03, RF-04 / CA-9, CA-10: no login, senha com caractere fora do conjunto responde o 401 genérico, mesmo sendo a senha certa")
    void login_deveResponder401Generico_quandoSenhaCertaComCaractereForaDoConjunto(String senha) throws Exception {
        gravarContaAntiga(EMAIL, new BCryptPasswordEncoder(10).encode(senha));
        MvcResult referencia = postarLogin("ninguem@exemplo.com", SENHA);

        MvcResult resultado = postarLogin(EMAIL, senha);

        assertCredenciaisInvalidas(resultado);
        assertThat(resultado.getResponse().getContentAsString()).isEqualTo(referencia.getResponse().getContentAsString());
    }

    @Test
    @DisplayName("RF-04 / CA-9, RS-03, RS-04: senha com caractere fora do conjunto conta como falha no limite de tentativas")
    void login_deveContarFalha_quandoSenhaComCaractereForaDoConjunto() throws Exception {
        gravarContaAntiga(EMAIL, new BCryptPasswordEncoder(10).encode("Tsugirá#2026"));
        for (int i = 0; i < 5; i++) {
            assertThat(postarLogin(EMAIL, "Tsugirá#2026").getResponse().getStatus()).isEqualTo(401);
        }

        assertThat(postarLogin(EMAIL, "Tsugirá#2026").getResponse().getStatus()).isEqualTo(429);
    }

    @ParameterizedTest(name = "e-mail \"{0}\"")
    @ValueSource(strings = {"", "maria", "maria@", "e-mail com 255 caracteres", "ausente"})
    @DisplayName("RS-16, RS-03: o login não valida o formato do e-mail: vazio, malformado, longo ou ausente responde o mesmo 401")
    void login_deveResponder401_quandoEmailMalformado(String caso) throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        MvcResult resultado;
        if (caso.equals("ausente")) {
            resultado = mvc.perform(post("/api/auth/login").with(comTokenCsrf())
                    .contentType(MediaType.APPLICATION_JSON).content("{}")).andReturn();
        } else {
            String email = caso.startsWith("e-mail com") ? "a".repeat(243) + "@exemplo.com" : caso;
            resultado = postarLogin(email, SENHA);
        }

        assertCredenciaisInvalidas(resultado);
    }

    @Test
    @DisplayName("RS-16: e-mail com acento não encontra a conta: responde o 401 do RS-03, e não 400")
    void login_deveResponder401_quandoEmailComAcento() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);

        assertCredenciaisInvalidas(postarLogin("mária@exemplo.com", SENHA));
    }

    @Test
    @DisplayName("RF-04 / CA-6, RS-04: sexta tentativa responde 429 mesmo com a senha certa; 15 minutos depois, 200")
    void login_deveBloquearNaSextaTentativa_eLiberarDepoisDe15Minutos() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        for (int i = 0; i < 5; i++) {
            assertThat(postarLogin(EMAIL, "errada123").getResponse().getStatus()).isEqualTo(401);
        }

        mvc.perform(post("/api/auth/login").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json(java.util.Map.of("email", EMAIL, "senha", SENHA))))
                .andExpect(status().isTooManyRequests())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MUITAS_TENTATIVAS));

        relogio.avancar(Duration.ofMinutes(15));
        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    @DisplayName("RS-04, RS-16: variação de maiúsculas do e-mail conta no mesmo contador")
    void login_deveContarMaiusculasNoMesmoEmail() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        postarLogin("MARIA@exemplo.com", "errada123");
        postarLogin("Maria@Exemplo.com", "errada123");
        postarLogin(" maria@EXEMPLO.com ", "errada123");
        postarLogin("maria@exemplo.COM", "errada123");
        postarLogin("MARIA@EXEMPLO.COM", "errada123");

        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(429);
    }

    @Test
    @DisplayName("RS-04: variante Unicode do e-mail não encontra a conta nem abre contador contra ela")
    void login_naoDeveBloquearConta_quandoFalhasSaoDeVarianteUnicode() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        for (int i = 0; i < 5; i++) {
            assertCredenciaisInvalidas(postarLogin("ｍaria@exemplo.com", SENHA));
        }

        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    @DisplayName("RS-33: login certo e login errado não escrevem dados pessoais no log")
    void login_naoDeveEscreverDadosPessoaisNoLog(CapturedOutput saida) throws Exception {
        cadastrar("Zuleica Entrada", "zuleica.entrada@exemplo.com", "Log#senha2026z");
        String jwt = valorDoCookie(setCookie(postarLogin("zuleica.entrada@exemplo.com", "Log#senha2026z"), COOKIE_DE_SESSAO));
        postarLogin("zuleica.entrada@exemplo.com", "Logerrada2026w");

        assertThat(saida.getAll()).doesNotContain(
                "Zuleica Entrada", "zuleica.entrada@exemplo.com", "Log#senha2026z", "Logerrada2026w", jwt);
    }

    // ---------- POST /api/auth/logout (UC-04) ----------

    @Test
    @DisplayName("RF-04 / CA-5, RS-07: sair responde 204 e apaga o cookie; sem o cookie, os próprios dados respondem 401")
    void logout_deveResponder204EApagarCookie() throws Exception {
        cadastrar("Maria Souza", EMAIL, SENHA);
        Cookie sessao = entrar(EMAIL, SENHA);

        MvcResult resultado = mvc.perform(post("/api/auth/logout").cookie(sessao).with(comTokenCsrf()))
                .andExpect(status().isNoContent()).andReturn();

        String cookie = setCookie(resultado, COOKIE_DE_SESSAO);
        assertThat(cookie).isNotNull().contains("Max-Age=0", "Path=/api");
        assertThat(valorDoCookie(cookie)).isEmpty();
        mvc.perform(get("/api/usuarios/eu")).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"sem cookie de sessão", "com cookie de sessão inválido"})
    @DisplayName("RF-04 / CA-5, RS-09: sair é público e responde 204 mesmo sem sessão válida (ADR-016)")
    void logout_deveResponder204_semSessaoValida(String caso) throws Exception {
        var requisicao = post("/api/auth/logout").with(comTokenCsrf());
        if (caso.startsWith("com")) {
            requisicao.cookie(new Cookie(COOKIE_DE_SESSAO, "token.vencido.invalido"));
        }

        MvcResult resultado = mvc.perform(requisicao).andExpect(status().isNoContent()).andReturn();

        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).contains("Max-Age=0");
    }

    // ---------- POST /api/auth/senha/vazamento (UC-01, diagrama 3) ----------

    private static final String VAZAMENTO = "/api/auth/senha/vazamento";
    private static final String SENHA_VAZADA = "Senha123@";

    private MvcResult postarVazamento(String senha) throws Exception {
        return mvc.perform(post(VAZAMENTO).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(java.util.Map.of("senha", senha)))).andReturn();
    }

    @Test
    @DisplayName("RS-47, RF-01 / CA-19: a consulta responde 200 só com o campo vazada")
    void consultarVazamento_deveResponder200SoComVazada() throws Exception {
        SENHAS_VAZADAS.responder(200, ServicoDeSenhasVazadasSimulado.linhas(
                ServicoDeSenhasVazadasSimulado.sufixo(SENHA_VAZADA) + ":52"));

        MvcResult vazada = postarVazamento(SENHA_VAZADA);
        MvcResult naoVazada = postarVazamento(SENHA);

        assertThat(vazada.getResponse().getStatus()).isEqualTo(200);
        assertThat(vazada.getResponse().getContentAsString()).isEqualTo("{\"vazada\":true}");
        assertThat(naoVazada.getResponse().getStatus()).isEqualTo(200);
        assertThat(naoVazada.getResponse().getContentAsString()).isEqualTo("{\"vazada\":false}");
        assertThat(SENHAS_VAZADAS.pedidos()).extracting(ServicoDeSenhasVazadasSimulado.Pedido::caminho)
                .containsExactly("/range/" + ServicoDeSenhasVazadasSimulado.prefixo(SENHA_VAZADA),
                        "/range/" + ServicoDeSenhasVazadasSimulado.prefixo(SENHA));
    }

    @ParameterizedTest(name = "{0}")
    @org.junit.jupiter.params.provider.CsvSource(delimiter = '|', value = {
        "abcdefg1|A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.",
        "73 caracteres válidos|A senha pode ter até 72 caracteres."
    })
    @DisplayName("RS-02, RS-47: a consulta recusa senha fora da política com 400 e não chama o serviço")
    void consultarVazamento_deveResponder400SemChamarOServico_quandoSenhaForaDaPolitica(String caso, String mensagem)
            throws Exception {
        String senha = caso.startsWith("73") ? "Aa1!" + "b".repeat(69) : caso;

        mvc.perform(post(VAZAMENTO).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(java.util.Map.of("senha", senha))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.senha").value(mensagem));

        assertThat(SENHAS_VAZADAS.pedidos()).isEmpty();
    }

    @ParameterizedTest(name = "serviço externo responde {0}")
    @ValueSource(ints = {500, 429})
    @DisplayName("RS-47: serviço fora do ar responde 503 com o detalhe fixo, sem dados")
    void consultarVazamento_deveResponder503ComDetalheFixo_quandoServicoForaDoAr(int statusExterno) throws Exception {
        // status externo diferente de 503: o 503 da resposta é nosso, e o do serviço não pode vazar no corpo
        SENHAS_VAZADAS.responder(statusExterno, ServicoDeSenhasVazadasSimulado.linhas(
                ServicoDeSenhasVazadasSimulado.sufixo(SENHA_VAZADA) + ":52"));

        MvcResult resultado = postarVazamento(SENHA_VAZADA);

        assertThat(resultado.getResponse().getStatus()).isEqualTo(503);
        assertThat(resultado.getResponse().getContentType()).startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        String corpo = resultado.getResponse().getContentAsString();
        assertThat((String) com.jayway.jsonpath.JsonPath.read(corpo, "$.detail"))
                .isEqualTo("A consulta de senha vazada está indisponível agora.");
        assertThat((Integer) com.jayway.jsonpath.JsonPath.read(corpo, "$.status")).isEqualTo(503);
        String hash = ServicoDeSenhasVazadasSimulado.sha1(SENHA_VAZADA);
        assertThat(corpo).doesNotContain("vazada\"", SENHA_VAZADA, hash, hash.toLowerCase(),
                ServicoDeSenhasVazadasSimulado.prefixo(SENHA_VAZADA), ServicoDeSenhasVazadasSimulado.sufixo(SENHA_VAZADA),
                SENHAS_VAZADAS.url(), "127.0.0.1", "/range/", "trace", "exception", "java.", "org.");
        String corpoSemOStatus = com.jayway.jsonpath.JsonPath.parse(corpo).delete("$.status").jsonString();
        assertThat(corpoSemOStatus).doesNotContain(String.valueOf(statusExterno));
    }

    @Test
    @DisplayName("RS-08: POST sem token CSRF responde 403 e nada muda (consulta de senha vazada: o serviço externo não recebe pedido)")
    void consultarVazamento_deveResponder403_quandoSemTokenCsrf() throws Exception {
        mvc.perform(post(VAZAMENTO).contentType(MediaType.APPLICATION_JSON)
                .content(json(java.util.Map.of("senha", SENHA_VAZADA))))
                .andExpect(status().isForbidden());

        assertThat(SENHAS_VAZADAS.pedidos()).isEmpty();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"sem cookie de sessão", "com cookie de sessão inválido"})
    @DisplayName("RS-09: a consulta de senha vazada não exige sessão (ADR-016)")
    void consultarVazamento_deveResponder200_semSessao(String caso) throws Exception {
        var requisicao = post(VAZAMENTO).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(java.util.Map.of("senha", SENHA)));
        if (caso.startsWith("com")) {
            requisicao.cookie(new Cookie(COOKIE_DE_SESSAO, "token.vencido.invalido"));
        }

        mvc.perform(requisicao).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RS-09: a operação pública é um par verbo e caminho: GET /api/auth/senha/vazamento responde 401 sem sessão")
    void consultarVazamento_deveResponder401_quandoOutroVerbo() throws Exception {
        mvc.perform(get(VAZAMENTO)).andExpect(status().isUnauthorized());

        assertThat(SENHAS_VAZADAS.pedidos()).isEmpty();
    }

    @Test
    @DisplayName("RS-33, RS-47: a consulta com o serviço fora do ar não escreve no log a senha, o hash nem o prefixo")
    void consultarVazamento_naoDeveEscreverSenhaHashNemPrefixoNoLog(CapturedOutput saida) throws Exception {
        String senha = "Log#vazada2026v";
        String hash = ServicoDeSenhasVazadasSimulado.sha1(senha);
        SENHAS_VAZADAS.responder(503, "");

        postarVazamento(senha);

        assertThat(saida.getAll()).doesNotContain(senha, hash, hash.toLowerCase(),
                ServicoDeSenhasVazadasSimulado.prefixo(senha), ServicoDeSenhasVazadasSimulado.sufixo(senha));
    }

    // ---------- redefinição de senha (UC-36, UC-37; RS-36 a RS-42, RS-47) ----------

    private static final String PEDIDO = "/api/auth/senha/pedido";
    private static final String REDEFINICAO = "/api/auth/senha/redefinicao";
    private static final String NOVA_SENHA = "Travessia#2027";
    private static final String LINK_NAO_VALE = "Este link não vale mais. Peça um novo.";
    private static final String MUITOS_PEDIDOS = "Muitos pedidos. Aguarde até 1 hora e tente de novo.";

    private MvcResult pedirLink(String email) throws Exception {
        Map<String, Object> corpo = new HashMap<>();
        corpo.put("email", email);
        return mvc.perform(post(PEDIDO).with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content(json(corpo)))
                .andReturn();
    }

    private MvcResult redefinir(String token, String senha) throws Exception {
        Map<String, Object> corpo = new HashMap<>();
        corpo.put("token", token);
        corpo.put("senha", senha);
        return mvc.perform(post(REDEFINICAO).with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content(json(corpo)))
                .andReturn();
    }

    /** Pede o link e devolve o token que chegou ao remetente simulado (o banco só tem o hash, RS-37). */
    private String tokenRecebido(String email) throws Exception {
        assertThat(pedirLink(email).getResponse().getStatus()).isEqualTo(202);
        return remetente.proximo().token();
    }

    private long mariaCadastrada() {
        return gravarUsuario("Maria Souza", EMAIL, SENHA, "CIDADAO");
    }

    private static String corpo(MvcResult resultado) throws Exception {
        return resultado.getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    private void assertLinkNaoVale(MvcResult resultado) throws Exception {
        assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
        assertThat(resultado.getResponse().getContentType()).startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        assertThat(JsonPath.<String>read(corpo(resultado), "$.campos.token")).isEqualTo(LINK_NAO_VALE);
    }

    // ----- POST /api/auth/senha/pedido (UC-36) -----

    @Test
    @DisplayName("RF-29 / CA-2, CA-3, RS-36: o pedido responde igual para e-mail com conta, sem conta e de conta desativada")
    void pedido_deveResponderIgual_comOuSemConta() throws Exception {
        mariaCadastrada();
        long desativada = gravarUsuario("Joana Lima", "joana@exemplo.com", SENHA, "CIDADAO");
        jdbc.update("UPDATE usuario SET ativo = false WHERE id = ?", desativada);

        MvcResult comConta = pedirLink(EMAIL);
        MvcResult semConta = pedirLink("ninguem@exemplo.com");
        MvcResult contaDesativada = pedirLink("joana@exemplo.com");
        MvcResult malformado = pedirLink("isto-nao-e-email");

        for (MvcResult resultado : List.of(comConta, semConta, contaDesativada, malformado)) {
            assertThat(resultado.getResponse().getStatus()).isEqualTo(202);
            assertThat(corpo(resultado)).isEmpty();
        }
    }

    @Test
    @DisplayName("RF-29 / CA-2, CA-3, RS-36: só conta ativa recebe o link, de qualquer perfil")
    void pedido_soContaAtivaRecebeOLink() throws Exception {
        long maria = mariaCadastrada();
        long desativada = gravarUsuario("Joana Lima", "joana@exemplo.com", SENHA, "CIDADAO");
        jdbc.update("UPDATE usuario SET ativo = false WHERE id = ?", desativada);

        long organizacao = gravarUsuario("Rita Alves", "rita@exemplo.com", SENHA, "ORGANIZACAO");
        long admin = gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", SENHA, "ADMIN");
        long organizacaoDesativada = gravarUsuario("Lia Rocha", "lia@exemplo.com", SENHA, "ORGANIZACAO");
        long adminDesativado = gravarUsuario("Bia Nunes", "bia.admin@exemplo.com", SENHA, "ADMIN");
        jdbc.update("UPDATE usuario SET ativo = false WHERE id IN (?, ?)", organizacaoDesativada, adminDesativado);

        pedirLink("joana@exemplo.com");
        pedirLink("lia@exemplo.com");
        pedirLink("bia.admin@exemplo.com");
        pedirLink("ninguem@exemplo.com");
        pedirLink(EMAIL);
        pedirLink("rita@exemplo.com");
        pedirLink("carla.admin@exemplo.com");

        // RS-36 (P-18): CIDADAO, ORGANIZACAO e ADMIN ativos recebem, cada um no e-mail gravado na conta
        Map<Long, String> recebidos = new HashMap<>();
        for (int i = 0; i < 3; i++) {
            RemetenteSimulado.Envio envio = remetente.proximo();
            recebidos.put(envio.usuarioId(), envio.destinatario());
        }
        assertThat(recebidos).containsOnly(Map.entry(maria, EMAIL), Map.entry(organizacao, "rita@exemplo.com"),
                Map.entry(admin, "carla.admin@exemplo.com"));
        remetente.nenhumEnvioEm(Duration.ofMillis(800));
    }

    @Test
    @DisplayName("RS-36: o pedido responde antes de o envio terminar e igual quando o envio falha")
    void pedido_deveResponderAntesDoEnvio_eIgualQuandoOEnvioFalha() throws Exception {
        mariaCadastrada();
        remetente.parar();

        MvcResult enquantoEnvia = pedirLink(EMAIL);

        assertThat(enquantoEnvia.getResponse().getStatus()).isEqualTo(202);
        remetente.liberar();
        remetente.proximo();
        remetente.falharCom(new IllegalStateException("falha simulada do servidor de e-mail"));
        MvcResult comFalha = pedirLink(EMAIL);
        assertThat(comFalha.getResponse().getStatus()).isEqualTo(202);
        assertThat(corpo(comFalha)).isEqualTo(corpo(enquantoEnvia)).isEmpty();
    }

    @Test
    @DisplayName("RS-36: o pedido não muda a senha")
    void pedido_naoDeveMudarASenha() throws Exception {
        mariaCadastrada();

        tokenRecebido(EMAIL);

        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    @DisplayName("RS-36: a resposta do pedido não traz o link nem o token")
    void pedido_naoDeveTrazerOLinkNemOToken() throws Exception {
        mariaCadastrada();

        MvcResult resultado = pedirLink(EMAIL);
        String token = remetente.proximo().token();

        assertThat(corpo(resultado)).isEmpty();
        for (String cabecalho : resultado.getResponse().getHeaderNames()) {
            assertThat(resultado.getResponse().getHeaders(cabecalho)).noneMatch(valor -> valor.contains(token)
                    || valor.contains("nova-senha"));
        }
        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).isNull();
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {""})
    @DisplayName("RF-29 / CA-1, RS-16: pedido com e-mail vazio responde 400 em campos.email e nada é enviado")
    void pedido_deveResponder400_quandoEmailVazio(String email) throws Exception {
        mariaCadastrada();

        MvcResult resultado = pedirLink(email);

        assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
        assertThat(JsonPath.<Object>read(corpo(resultado), "$.campos.email")).isNotNull();
        remetente.nenhumEnvioEm(Duration.ofMillis(500));
    }

    @Test
    @DisplayName("RS-08: pedido e redefinição sem o token CSRF respondem 403")
    void pedidoERedefinicao_semCsrf_devemResponder403() throws Exception {
        mariaCadastrada();

        mvc.perform(post(PEDIDO).contentType(MediaType.APPLICATION_JSON).content(json(Map.of("email", EMAIL))))
                .andExpect(status().isForbidden());
        mvc.perform(post(REDEFINICAO).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("token", "a".repeat(43), "senha", NOVA_SENHA))))
                .andExpect(status().isForbidden());

        remetente.nenhumEnvioEm(Duration.ofMillis(500));
    }

    @Test
    @DisplayName("RS-09: pedir e concluir a redefinição de senha não exigem sessão; outro verbo no mesmo caminho responde 401")
    void pedidoERedefinicao_naoDevemExigirSessao() throws Exception {
        mariaCadastrada();
        Cookie invalido = new Cookie(COOKIE_DE_SESSAO, "token.vencido.invalido");

        // sem cookie de sessão e com um cookie inválido, que a operação pública ignora (ADR-016)
        assertThat(pedirLink(EMAIL).getResponse().getStatus()).isEqualTo(202);
        remetente.proximo();
        assertThat(mvc.perform(post(PEDIDO).cookie(invalido).with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("email", EMAIL)))).andReturn().getResponse().getStatus()).isEqualTo(202);
        remetente.proximo();
        // a redefinição chega ao service: o token desconhecido recebe o 400 do link, e não o 401
        assertLinkNaoVale(redefinir("A".repeat(43), NOVA_SENHA));
        assertLinkNaoVale(mvc.perform(post(REDEFINICAO).cookie(invalido).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("token", "A".repeat(43), "senha", NOVA_SENHA))))
                .andReturn());

        for (String caminho : List.of(PEDIDO, REDEFINICAO)) {
            mvc.perform(get(caminho)).andExpect(status().isUnauthorized())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
            mvc.perform(put(caminho).with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content("{}"))
                    .andExpect(status().isUnauthorized());
        }
    }

    // ----- limites (RS-38, ADR-040) -----

    @Test
    @DisplayName("RF-29 / CA-7, RS-38: pedido acima do limite responde 429 e nenhum link é enviado, igual para e-mail sem conta")
    void pedido_acimaDoLimite_deveResponder429_eNaoEnviar() throws Exception {
        mariaCadastrada();
        for (int i = 0; i < 3; i++) {
            tokenRecebido(EMAIL);
        }

        MvcResult comConta = mvc.perform(post(PEDIDO).with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", " Maria@Exemplo.com "))))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.detail").value(MUITOS_PEDIDOS))
                .andReturn();
        remetente.nenhumEnvioEm(Duration.ofMillis(800));

        // e-mail sem conta: o mesmo limite e o mesmo corpo do 429 (o contador não consulta o banco)
        for (int i = 0; i < 3; i++) {
            assertThat(pedirLink("ninguem@exemplo.com").getResponse().getStatus()).isEqualTo(202);
        }
        MvcResult semConta = pedirLink("ninguem@exemplo.com");

        assertThat(semConta.getResponse().getStatus()).isEqualTo(429);
        assertThat(semConta.getResponse().getContentType()).isEqualTo(comConta.getResponse().getContentType());
        assertThat(corpo(semConta)).isEqualTo(corpo(comConta));
        remetente.nenhumEnvioEm(Duration.ofMillis(500));
    }

    @Test
    @DisplayName("RF-29 / CA-7, RS-38: não há limite por IP nos pedidos")
    void pedido_naoDeveTerLimitePorIp() throws Exception {
        for (int i = 0; i < 12; i++) {
            final int n = i;
            mvc.perform(post(PEDIDO).with(comTokenCsrf()).with(pedido -> {
                        pedido.setRemoteAddr("203.0.113.7");
                        return pedido;
                    }).header("X-Forwarded-For", "198.51.100.9").contentType(MediaType.APPLICATION_JSON)
                            .content(json(Map.of("email", "pessoa" + n + "@exemplo.com"))))
                    .andExpect(status().isAccepted());
        }
    }

    @Test
    @DisplayName("RS-38: tentativas com link que não vale não bloqueiam o link válido")
    void redefinicao_tentativasInvalidas_naoDevemBloquearOLinkValido() throws Exception {
        mariaCadastrada();
        String token = tokenRecebido(EMAIL);
        // troca o 1º caractere por outro que com certeza é diferente
        String outro = (token.charAt(0) == 'x' ? "y" : "x") + token.substring(1);
        for (int i = 0; i < 15; i++) {
            assertLinkNaoVale(redefinir(outro, NOVA_SENHA));
        }

        assertThat(redefinir(token, NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);
    }

    // ----- POST /api/auth/senha/redefinicao (UC-37) -----

    @Test
    @DisplayName("RF-29 / CA-5, RS-37: o link só serve uma vez")
    void redefinicao_linkSoServeUmaVez() throws Exception {
        mariaCadastrada();
        String token = tokenRecebido(EMAIL);

        assertThat(redefinir(token, NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);
        assertLinkNaoVale(redefinir(token, "Outra#Senha2028"));

        assertThat(postarLogin(EMAIL, NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);
        assertThat(postarLogin(EMAIL, "Outra#Senha2028").getResponse().getStatus()).isEqualTo(401);
    }

    @Test
    @DisplayName("RF-29 / CA-5, RS-37: link alterado, vencido, usado e substituído recebem a mesma resposta")
    void redefinicao_linksQueNaoValem_devemReceberAMesmaResposta() throws Exception {
        mariaCadastrada();
        gravarUsuario("Joana Lima", "joana@exemplo.com", SENHA, "CIDADAO");
        String usado = tokenRecebido("joana@exemplo.com");
        assertThat(redefinir(usado, NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);
        String substituido = tokenRecebido(EMAIL);
        String valido = tokenRecebido(EMAIL);
        String alterado = (valido.charAt(0) == 'A' ? "B" : "A") + valido.substring(1);

        MvcResult respostaAlterado = redefinir(alterado, NOVA_SENHA);
        MvcResult respostaUsado = redefinir(usado, NOVA_SENHA);
        MvcResult respostaSubstituido = redefinir(substituido, NOVA_SENHA);
        relogio.avancar(Duration.ofMinutes(31));
        MvcResult respostaVencido = redefinir(valido, NOVA_SENHA);

        for (MvcResult resultado : List.of(respostaAlterado, respostaUsado, respostaSubstituido, respostaVencido)) {
            assertLinkNaoVale(resultado);
            assertThat(corpo(resultado)).isEqualTo(corpo(respostaAlterado));
        }
        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(200);
    }

    @ParameterizedTest(name = "{0} caracteres")
    @ValueSource(ints = {0, 42, 44})
    @DisplayName("RF-29 / CA-5, RS-37: token de outro tamanho recebe a resposta do link que não vale e não conta no limite")
    void redefinicao_tokenDeOutroTamanho_deveReceberARespostaDoLinkQueNaoVale(int tamanho) throws Exception {
        mariaCadastrada();
        String valido = tokenRecebido(EMAIL);
        String referencia = corpo(redefinir("A".repeat(43), NOVA_SENHA));

        for (int i = 0; i < 5; i++) {
            MvcResult resultado = redefinir(tamanho == 0 ? null : "A".repeat(tamanho), NOVA_SENHA);
            assertLinkNaoVale(resultado);
            assertThat(corpo(resultado)).isEqualTo(referencia);
        }

        // o contador de pedidos do e-mail continua em 1: mais dois pedidos são aceitos
        assertThat(pedirLink(EMAIL).getResponse().getStatus()).isEqualTo(202);
        assertThat(pedirLink(EMAIL).getResponse().getStatus()).isEqualTo(202);
        assertThat(valido).hasSize(43);
    }

    static Stream<Arguments> novasSenhasForaDaPolitica() {
        return Stream.of(
                Arguments.of("Travessia2027", "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."),
                Arguments.of("travessia#2027", "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."),
                Arguments.of("abcdefgh", "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."),
                Arguments.of("Travessiá#2027", null),
                Arguments.of("Aa1!" + "b".repeat(69), null));
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("novasSenhasForaDaPolitica")
    @DisplayName("RF-29 / CA-6, CA-11, RS-39: a redefinição recusa senha fora da política e o link continua valendo")
    void redefinicao_deveRecusarSenhaForaDaPolitica_eOLinkContinuaValendo(String senha, String mensagem) throws Exception {
        mariaCadastrada();
        String token = tokenRecebido(EMAIL);

        MvcResult resultado = redefinir(token, senha);

        assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
        String noCampo = JsonPath.<String>read(corpo(resultado), "$.campos.senha");
        assertThat(noCampo).isNotBlank();
        if (mensagem != null) {
            assertThat(noCampo).isEqualTo(mensagem);
        }
        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(200);
        assertThat(redefinir(token, NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    @DisplayName("RF-29 / CA-4, RS-39: depois da redefinição, a senha nova entra e a antiga responde 401")
    void redefinicao_senhaNovaEntra_eAAntigaResponde401() throws Exception {
        mariaCadastrada();

        MvcResult resultado = redefinir(tokenRecebido(EMAIL), NOVA_SENHA);

        assertThat(resultado.getResponse().getStatus()).isEqualTo(200);
        assertThat(postarLogin(EMAIL, NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);
        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(401);
    }

    @Test
    @DisplayName("RS-39: a redefinição libera o login bloqueado por tentativas")
    void redefinicao_deveLiberarOLoginBloqueado() throws Exception {
        mariaCadastrada();
        for (int i = 0; i < 5; i++) {
            postarLogin(EMAIL, "Errada#2026x");
        }
        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(429);

        assertThat(redefinir(tokenRecebido(EMAIL), NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);

        assertThat(postarLogin(EMAIL, NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    @DisplayName("RF-29 / CA-4, RS-39: a redefinição não abre sessão")
    void redefinicao_naoDeveAbrirSessao() throws Exception {
        mariaCadastrada();

        MvcResult resultado = redefinir(tokenRecebido(EMAIL), NOVA_SENHA);

        String cookie = setCookie(resultado, COOKIE_DE_SESSAO);
        assertThat(cookie).contains("Max-Age=0");
        assertThat(valorDoCookie(cookie)).isEmpty();
        assertThat(corpo(resultado)).doesNotContain("email", "nome", "perfil", EMAIL);
    }

    @Test
    @DisplayName("RS-40: a resposta da redefinição apaga o cookie de sessão")
    void redefinicao_deveApagarOCookieDeSessao() throws Exception {
        mariaCadastrada();
        Cookie sessao = entrar(EMAIL, SENHA);
        String token = tokenRecebido(EMAIL);

        MvcResult resultado = mvc.perform(post(REDEFINICAO).cookie(sessao).with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("token", token, "senha", NOVA_SENHA)))).andReturn();

        assertThat(resultado.getResponse().getStatus()).isEqualTo(200);
        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).contains("Max-Age=0", "Path=/api");
    }

    @Test
    @DisplayName("RS-40: token emitido antes da redefinição responde 401 e apaga o cookie")
    void redefinicao_tokenAnterior_deveResponder401EApagarOCookie() throws Exception {
        mariaCadastrada();
        Cookie sessao = entrar(EMAIL, SENHA);
        relogio.avancar(Duration.ofSeconds(2));

        assertThat(redefinir(tokenRecebido(EMAIL), NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);

        MvcResult resultado = mvc.perform(get("/api/usuarios/eu").cookie(sessao)).andReturn();
        assertThat(resultado.getResponse().getStatus()).isEqualTo(401);
        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).contains("Max-Age=0");
    }

    @Test
    @DisplayName("RS-40: login feito depois da redefinição continua valendo")
    void redefinicao_loginDepois_deveContinuarValendo() throws Exception {
        mariaCadastrada();
        assertThat(redefinir(tokenRecebido(EMAIL), NOVA_SENHA).getResponse().getStatus()).isEqualTo(200);

        // no mesmo segundo da redefinição (senhaAlteradaEm é truncado para o segundo)
        Cookie sessao = entrar(EMAIL, NOVA_SENHA);
        mvc.perform(get("/api/usuarios/eu").cookie(sessao)).andExpect(status().isOk());
        relogio.avancar(Duration.ofMinutes(5));
        mvc.perform(get("/api/usuarios/eu").cookie(sessao)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RS-41: os cabeçalhos Host e X-Forwarded-Host não mudam o link")
    void pedido_cabecalhosDeHost_naoDevemMudarOLink() throws Exception {
        mariaCadastrada();

        mvc.perform(post(PEDIDO).with(comTokenCsrf()).header("Host", "golpe.exemplo.net")
                        .header("X-Forwarded-Host", "golpe.exemplo.net").header("X-Forwarded-Proto", "http")
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("email", EMAIL))))
                .andExpect(status().isAccepted());

        RemetenteSimulado.Envio envio = remetente.proximo();
        assertThat(envio.link()).startsWith(ORIGEM_DO_FRONTEND + "/nova-senha#token=").doesNotContain("golpe");
    }

    @Test
    @DisplayName("RS-42: pedir e concluir a redefinição não escrevem token, link nem e-mail no log")
    void redefinicao_naoDeveEscreverTokenLinkNemEmailNoLog(CapturedOutput saida) throws Exception {
        mariaCadastrada();
        pedirLink(EMAIL);
        RemetenteSimulado.Envio envio = remetente.proximo();
        pedirLink("ninguem@exemplo.com");

        redefinir(envio.token(), NOVA_SENHA);
        redefinir(envio.token(), NOVA_SENHA);

        assertThat(saida.getAll()).doesNotContain(envio.token(), envio.link(), "nova-senha#token", EMAIL,
                "ninguem@exemplo.com", NOVA_SENHA);
    }

    @Test
    @DisplayName("RF-29 / CA-12, RS-47: na redefinição, nova senha igual à anterior é gravada, o link é gasto e a resposta traz o aviso")
    void redefinicao_senhaIgualAAnterior_deveSerGravada_eTrazerOAviso() throws Exception {
        mariaCadastrada();
        String token = tokenRecebido(EMAIL);
        String hashAntes = jdbc.queryForObject("SELECT senha FROM usuario WHERE email = ?", String.class, EMAIL);

        MvcResult resultado = redefinir(token, SENHA);

        assertThat(resultado.getResponse().getStatus()).isEqualTo(200);
        assertThat(JsonPath.<Boolean>read(corpo(resultado), "$.senhaIgualAnterior")).isTrue();
        assertThat(jdbc.queryForObject("SELECT senha FROM usuario WHERE email = ?", String.class, EMAIL)).isNotEqualTo(hashAntes);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM redefinicao_senha", Long.class)).isZero();
        assertLinkNaoVale(redefinir(token, SENHA));
        assertThat(postarLogin(EMAIL, SENHA).getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    @DisplayName("RS-47: na redefinição, senha diferente da anterior não traz o aviso")
    void redefinicao_senhaDiferente_naoDeveTrazerOAviso() throws Exception {
        mariaCadastrada();

        MvcResult resultado = redefinir(tokenRecebido(EMAIL), NOVA_SENHA);

        assertThat(resultado.getResponse().getStatus()).isEqualTo(200);
        assertThat(corpo(resultado)).isEqualTo("{\"senhaIgualAnterior\":false}");
    }
}
