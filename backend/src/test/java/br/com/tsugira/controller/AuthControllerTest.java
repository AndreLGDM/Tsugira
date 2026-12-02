package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.web.servlet.MvcResult;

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
}
