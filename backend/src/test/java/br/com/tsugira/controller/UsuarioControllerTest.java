package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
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
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import br.com.tsugira.TesteDeIntegracao;

@ExtendWith(OutputCaptureExtension.class)
class UsuarioControllerTest extends TesteDeIntegracao {

    private static final String SENHA = "Tsugira#2026a";
    private static final String MENSAGEM_IDADE = "É preciso ter 18 anos ou mais para se cadastrar.";
    private static final String MENSAGEM_MINIMO = "A senha deve ter pelo menos 8 caracteres.";
    private static final String MENSAGEM_MAXIMO = "A senha pode ter até 72 caracteres.";
    private static final String MENSAGEM_COMPOSICAO = "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.";
    private static final String MENSAGEM_ESPACOS = "A senha não pode ter espaços.";
    private static final String MENSAGEM_ACENTOS = "A senha não pode ter acentos.";
    private static final String MENSAGEM_ESPACOS_E_ACENTOS = "A senha não pode ter espaços nem acentos.";
    private static final String MENSAGEM_OUTRO_CARACTERE = "Use só letras sem acento, números e símbolos do teclado.";
    // 72 caracteres de ! a ~, com maiúscula, minúscula, número e símbolo
    private static final String SENHA_72 = "Aa1!" + "b".repeat(68);

    private static Map<String, Object> cadastroDaMaria() {
        return corpoDeCadastro("Maria Souza", "maria@exemplo.com", SENHA, "1990-05-10");
    }

    private LocalDate hoje() {
        return LocalDate.now(relogio);
    }

    // ---------- POST /api/usuarios (UC-01) ----------

    @Test
    @DisplayName("RF-01 / CA-1, RS-22, RS-31: cadastro válido responde 201 com perfil CIDADAO, sem senha nem data de nascimento")
    void cadastrarCidadao_deveResponder201SemDadosSensiveis_quandoValido() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(cadastroDaMaria())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.nome").value("Maria Souza"))
                .andExpect(jsonPath("$.email").value("maria@exemplo.com"))
                .andExpect(jsonPath("$.perfil").value("CIDADAO"))
                .andExpect(jsonPath("$.ativo").value(true))
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.dataNascimento").doesNotExist())
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("$2"))));

        Map<String, Object> linha = jdbc.queryForMap("SELECT * FROM usuario WHERE email = 'maria@exemplo.com'");
        assertThat(linha.get("perfil")).isEqualTo("CIDADAO");
        assertThat(linha.get("criado_em")).isNotNull();
        String hash = (String) linha.get("senha");
        assertThat(hash).isNotEqualTo(SENHA).matches("^\\$2[aby]\\$\\d{2}\\$.{53}$");
        assertThat(Integer.parseInt(hash.substring(4, 6))).isGreaterThanOrEqualTo(10);
        assertThat(new BCryptPasswordEncoder().matches(SENHA, hash)).isTrue();
    }

    @Test
    @DisplayName("RF-01 / CA-2: e-mail já cadastrado responde 409 e não cria outro usuário")
    void cadastrarCidadao_deveResponder409_quandoEmailJaCadastrado() throws Exception {
        cadastrar("Maria Souza", "maria@exemplo.com", SENHA);

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Outra Maria", "maria@exemplo.com", "Outra#Senha1", "1985-01-01"))))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Este e-mail já está cadastrado."));

        assertThat(contarUsuarios()).isEqualTo(1);
    }

    @Test
    @DisplayName("RS-16: e-mail em maiúsculas é a mesma conta: o segundo cadastro responde 409 e o login responde 200")
    void cadastrarCidadao_deveTratarMaiusculasComoMesmaConta() throws Exception {
        cadastrar("Maria Souza", "maria@exemplo.com", SENHA);

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "  MARIA@EXEMPLO.COM ", SENHA, "1990-05-10"))))
                .andExpect(status().isConflict());

        assertThat(postarLogin("Maria@Exemplo.com", SENHA).getResponse().getStatus()).isEqualTo(200);
        assertThat(contarUsuarios()).isEqualTo(1);
    }

    @Test
    @DisplayName("RF-01 / CA-3, RS-16: nome vazio, e-mail maria@ e senha de 7 caracteres respondem 400 nos três campos")
    void cadastrarCidadao_deveResponder400NosTresCampos_quandoInvalidos() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("", "maria@", "1234567", "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.nome").exists())
                .andExpect(jsonPath("$.campos.email").exists())
                .andExpect(jsonPath("$.campos.senha").exists());

        assertThat(contarUsuarios()).isZero();
    }

    @ParameterizedTest(name = "nome com {0} caracteres")
    @ValueSource(ints = {1, 121})
    @DisplayName("RS-16: responde 400 e nada é gravado (nome abaixo do mínimo e acima do máximo)")
    void cadastrarCidadao_deveResponder400_quandoNomeForaDoLimite(int tamanho) throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("M".repeat(tamanho), "maria@exemplo.com", SENHA, "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.nome").exists());

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RF-01 / CA-3, RS-16: nome só com espaços é nome vazio e responde 400 em campos.nome, sem criar nada")
    void cadastrarCidadao_deveResponder400_quandoNomeSoComEspacos() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("   ", "maria@exemplo.com", SENHA, "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.nome").exists());

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RF-01 / CA-21: nome com espaços nas pontas responde 201 e a conta é criada com o nome aparado")
    void cadastrarCidadao_deveGravarNomeAparado_quandoNomeTemEspacosNasPontas() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("  Maria Souza  ", "maria@exemplo.com", SENHA, "1990-05-10"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Maria Souza"));

        assertThat(jdbc.queryForObject("SELECT nome FROM usuario WHERE email = 'maria@exemplo.com'", String.class))
                .isEqualTo("Maria Souza");
    }

    @Test
    @DisplayName("RF-01 / CA-21, RS-16: nome \"  M  \" (1 caractere depois de aparado) responde 400 em campos.nome, com a mensagem, e nada é criado")
    void cadastrarCidadao_deveResponder400_quandoNomeAparadoFicaComMenosDe2Caracteres() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("  M  ", "maria@exemplo.com", SENHA, "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.nome").value("O nome deve ter de 2 a 120 caracteres."));

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RF-01 / CA-21: nome com espaço não separável (U+00A0) nas pontas responde 201 e é gravado aparado")
    void cadastrarCidadao_deveGravarNomeAparado_quandoPontasTemEspacoNaoSeparavel() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("\u00A0 Maria Souza\u00A0 ", "maria@exemplo.com", SENHA, "1990-05-10"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Maria Souza"));

        assertThat(jdbc.queryForObject("SELECT nome FROM usuario WHERE email = 'maria@exemplo.com'", String.class))
                .isEqualTo("Maria Souza");
    }

    @Test
    @DisplayName("RF-01 / CA-21, RS-16: nome só de espaços não separáveis (U+00A0) e espaços responde 400 em campos.nome, com a mensagem, e nada é criado")
    void cadastrarCidadao_deveResponder400_quandoNomeSoTemEspacosNaoSeparaveis() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("\u00A0 \u00A0\u00A0", "maria@exemplo.com", SENHA, "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.nome").value("O nome deve ter de 2 a 120 caracteres."));

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RS-16: nome com 2 e com 120 caracteres é aceito")
    void cadastrarCidadao_deveAceitarNomeNosLimites() throws Exception {
        assertThat(postarCadastro(corpoDeCadastro("Mi", "mi@exemplo.com", SENHA, "1990-05-10"))
                .getResponse().getStatus()).isEqualTo(201);
        assertThat(postarCadastro(corpoDeCadastro("M".repeat(120), "m120@exemplo.com", SENHA, "1990-05-10"))
                .getResponse().getStatus()).isEqualTo(201);
    }

    @Test
    @DisplayName("RF-01 / CA-4, RS-12: perfil no corpo do cadastro responde 400 e nada é criado")
    void cadastrarCidadao_deveResponder400_quandoCorpoTrazPerfil() throws Exception {
        Map<String, Object> corpo = cadastroDaMaria();
        corpo.put("perfil", "ADMIN");

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.perfil").exists());

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RS-12: campo de controle não declarado no DTO (ativo, id) é ignorado e o servidor define os valores")
    void cadastrarCidadao_deveIgnorarCamposDeControle_naoDeclarados() throws Exception {
        Map<String, Object> corpo = cadastroDaMaria();
        corpo.put("ativo", false);
        corpo.put("id", 999999);

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ativo").value(true))
                .andExpect(jsonPath("$.id").value(org.hamcrest.Matchers.not(999999)));
    }

    @ParameterizedTest(name = "aceitePrivacidade = {0}")
    @ValueSource(strings = {"falso", "ausente"})
    @DisplayName("RF-01 / CA-5, RS-31: cadastro sem o aceite responde 400 com a mensagem e nada é criado")
    void cadastrarCidadao_deveResponder400_quandoSemAceite(String caso) throws Exception {
        Map<String, Object> corpo = cadastroDaMaria();
        if (caso.equals("falso")) {
            corpo.put("aceitePrivacidade", false);
        } else {
            corpo.remove("aceitePrivacidade");
        }

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.aceitePrivacidade")
                        .value("Para criar a conta, marque que você leu o aviso de privacidade."));

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RF-01 / CA-7, RS-02: senha de 7 caracteres responde 400 no campo senha e nada é criado")
    void cadastrarCidadao_deveResponder400_quandoSenhaCurta() throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "maria@exemplo.com", "1234567", "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.senha").value(MENSAGEM_MINIMO));

        assertThat(contarUsuarios()).isZero();
    }

    static Stream<Arguments> senhasForaDaPolitica() {
        return Stream.of(
                Arguments.of("Abc#123 (7 caracteres)", "Abc#123", MENSAGEM_MINIMO),
                Arguments.of("73 caracteres válidos", SENHA_72 + "c", MENSAGEM_MAXIMO),
                Arguments.of("abcdef1! (sem maiúscula)", "abcdef1!", MENSAGEM_COMPOSICAO),
                Arguments.of("ABCDEF1! (sem minúscula)", "ABCDEF1!", MENSAGEM_COMPOSICAO),
                Arguments.of("Abcdefg! (sem número)", "Abcdefg!", MENSAGEM_COMPOSICAO),
                Arguments.of("Abcdefg1 (sem símbolo)", "Abcdefg1", MENSAGEM_COMPOSICAO),
                Arguments.of("12345678 (sem letra nem símbolo)", "12345678", MENSAGEM_COMPOSICAO),
                Arguments.of("abcdefgh (sem maiúscula, número nem símbolo)", "abcdefgh", MENSAGEM_COMPOSICAO),
                Arguments.of("abcdefg1 (a senha antiga que o login aceita)", "abcdefg1", MENSAGEM_COMPOSICAO),
                Arguments.of("Abcd 123# (espaço)", "Abcd 123#", MENSAGEM_ESPACOS),
                Arguments.of("espaço não separável", "Abcd\u00A0123#", MENSAGEM_ESPACOS),
                Arguments.of("Ação123# (acento)", "Ação123#", MENSAGEM_ACENTOS),
                Arguments.of("Ação 123# (espaço e acento)", "Ação 123#", MENSAGEM_ESPACOS_E_ACENTOS),
                Arguments.of("Abcd123#º (outro caractere)", "Abcd123#º", MENSAGEM_OUTRO_CARACTERE));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("senhasForaDaPolitica")
    @DisplayName("RS-02, RF-01 / CA-7: cadastro responde 400 quando a senha não cumpre a política")
    void cadastrarCidadao_deveResponder400ComAMensagem_quandoSenhaForaDaPolitica(String caso, String senha, String mensagem) throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "maria@exemplo.com", senha, "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.senha").value(mensagem));

        assertThat(contarUsuarios()).isZero();
    }

    static Stream<Arguments> senhasComCaractereDaTela() {
        return Stream.of(
                Arguments.of("Tsugira 2026!", MENSAGEM_ESPACOS),
                Arguments.of("Tsugirá#2026", MENSAGEM_ACENTOS),
                Arguments.of("Tsugirá 2026!", MENSAGEM_ESPACOS_E_ACENTOS),
                Arguments.of("Tsugira#2026€", MENSAGEM_OUTRO_CARACTERE));
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("senhasComCaractereDaTela")
    @DisplayName("RF-01 / CA-17, RS-02: enviada direto à API, a senha com caractere fora do conjunto recebe 400 com a mesma mensagem da tela")
    void cadastrarCidadao_deveResponder400ComAMensagemDaTela_quandoSenhaComCaractereForaDoConjunto(String senha, String mensagem) throws Exception {
        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "maria@exemplo.com", senha, "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.senha").value(mensagem));

        assertThat(contarUsuarios()).isZero();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"Abcdef1!", "Abcdef1_", "Abcdef1-", "72 caracteres válidos"})
    @DisplayName("RS-02, RF-01 / CA-7, CA-18: cadastro aceita senha nos limites, mesmo de força fraca")
    void cadastrarCidadao_deveResponder201_quandoSenhaNosLimites(String caso) throws Exception {
        String senha = caso.startsWith("72") ? SENHA_72 : caso;

        assertThat(postarCadastro(corpoDeCadastro("Maria Souza", "maria@exemplo.com", senha, "1990-05-10"))
                .getResponse().getStatus()).isEqualTo(201);
    }

    @Test
    @DisplayName("RS-01: o cadastro grava hash BCrypt de custo 12")
    void cadastrarCidadao_deveGravarHashDeCusto12() throws Exception {
        cadastrar("Maria Souza", "maria@exemplo.com", SENHA);

        String hash = jdbc.queryForObject("SELECT senha FROM usuario WHERE email = 'maria@exemplo.com'", String.class);
        assertThat(hash.substring(0, 7)).isIn("$2a$12$", "$2b$12$", "$2y$12$");
        assertThat(new BCryptPasswordEncoder().matches(SENHA, hash)).isTrue();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"mária@exemplo.com", "255 caracteres"})
    @DisplayName("RF-01 / CA-8, RS-16: o cadastro recusa e-mail com acento ou com 255 caracteres")
    void cadastrarCidadao_deveResponder400_quandoEmailInvalido(String caso) throws Exception {
        String email = caso.startsWith("255") ? "a".repeat(243) + "@exemplo.com" : caso;

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", email, SENHA, "1990-05-10"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.email").exists());

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RF-02 / CA-1, RS-34: quem completa 18 anos hoje (data do servidor) é aceito com 201")
    void cadastrarCidadao_deveResponder201_quandoCompleta18AnosHoje() throws Exception {
        String nascimento = hoje().minusYears(18).toString();

        assertThat(postarCadastro(corpoDeCadastro("Maria Souza", "maria@exemplo.com", SENHA, nascimento))
                .getResponse().getStatus()).isEqualTo(201);
    }

    @Test
    @DisplayName("RF-02 / CA-2, RS-34: quem completa 18 anos amanhã recebe 400 no campo dataNascimento e nada é criado")
    void cadastrarCidadao_deveResponder400_quandoCompleta18AnosAmanha() throws Exception {
        String nascimento = hoje().minusYears(18).plusDays(1).toString();

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "maria@exemplo.com", SENHA, nascimento))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.dataNascimento").value(MENSAGEM_IDADE));

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RF-02 / CA-3: cadastro sem data de nascimento responde 400 com \"Informe a data de nascimento.\"")
    void cadastrarCidadao_deveResponder400_quandoSemDataNascimento() throws Exception {
        Map<String, Object> corpo = cadastroDaMaria();
        corpo.remove("dataNascimento");

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.dataNascimento").value("Informe a data de nascimento."));

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RF-02 / CA-4, RS-34: data de nascimento futura responde 400 e nada é criado")
    void cadastrarCidadao_deveResponder400_quandoDataFutura() throws Exception {
        String nascimento = hoje().plusMonths(1).toString();

        mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "maria@exemplo.com", SENHA, nascimento))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.dataNascimento").exists());

        assertThat(contarUsuarios()).isZero();
    }

    @Test
    @DisplayName("RS-33: cadastro aceito e cadastro recusado não escrevem dados pessoais no log")
    void cadastrarCidadao_naoDeveEscreverDadosPessoaisNoLog(CapturedOutput saida) throws Exception {
        postarCadastro(corpoDeCadastro("Zuleica Registro", "zuleica.registro@exemplo.com", "Log#senha2026x", "1987-03-14"));
        postarCadastro(corpoDeCadastro("Zuleica Recusada", "zuleica.recusada@exemplo.com", "Log#senha2026y",
                hoje().plusDays(3).toString()));

        assertThat(saida.getAll()).doesNotContain(
                "Zuleica Registro", "zuleica.registro@exemplo.com", "Log#senha2026x", "1987-03-14",
                "Zuleica Recusada", "zuleica.recusada@exemplo.com", "Log#senha2026y");
    }

    // ---------- GET /api/usuarios/eu (UC-05) ----------

    @Test
    @DisplayName("RF-05 / CA-1, RS-22: com sessão, responde 200 com id, nome, e-mail, data de nascimento e perfil, sem senha")
    void buscarEu_deveResponder200ComOsPropriosDados_quandoHaSessao() throws Exception {
        long id = cadastrar("Maria Souza", "maria@exemplo.com", SENHA);
        Cookie sessao = entrar("maria@exemplo.com", SENHA);

        mvc.perform(get("/api/usuarios/eu").cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.nome").value("Maria Souza"))
                .andExpect(jsonPath("$.email").value("maria@exemplo.com"))
                .andExpect(jsonPath("$.dataNascimento").value("1990-05-10"))
                .andExpect(jsonPath("$.perfil").value("CIDADAO"))
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("$2"))));
    }

    @Test
    @DisplayName("RS-11: a rota não recebe id; usuarioId na consulta é ignorado e volta o usuário da sessão")
    void buscarEu_deveIgnorarUsuarioIdDaConsulta() throws Exception {
        long idDaMaria = cadastrar("Maria Souza", "maria@exemplo.com", SENHA);
        long idDoJoao = cadastrar("João Lima", "joao@exemplo.com", SENHA);
        Cookie sessaoDaMaria = entrar("maria@exemplo.com", SENHA);

        mvc.perform(get("/api/usuarios/eu").param("usuarioId", String.valueOf(idDoJoao)).cookie(sessaoDaMaria))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(idDaMaria))
                .andExpect(jsonPath("$.email").value("maria@exemplo.com"));
    }

    @Test
    @DisplayName("RF-05 / CA-6, RS-09: visitante sem login pede os próprios dados e recebe 401")
    void buscarEu_deveResponder401_quandoSemSessao() throws Exception {
        MvcResult resultado = mvc.perform(get("/api/usuarios/eu"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn();

        assertThat(resultado.getResponse().getContentAsString()).doesNotContain("dataNascimento");
    }

    // ---------- fatia 6: montagem (dados fictícios) ----------

    private static final String NOVA_SENHA = "Travessia#2027";
    private static final String MENSAGEM_SENHA_ATUAL = "Senha atual incorreta.";
    private static final String MOTIVO = "Conta usada para divulgar golpe de emprego.";

    private MockHttpServletRequestBuilder comCorpo(MockHttpServletRequestBuilder pedido, Cookie sessao, Object corpo) {
        if (sessao != null) {
            pedido.cookie(sessao);
        }
        return pedido.with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder atualizarEu(Cookie sessao, Object corpo) {
        return comCorpo(put("/api/usuarios/eu"), sessao, corpo);
    }

    private MockHttpServletRequestBuilder trocarSenha(Cookie sessao, String senhaAtual, String novaSenha) {
        Map<String, Object> corpo = new HashMap<>();
        corpo.put("senhaAtual", senhaAtual);
        corpo.put("novaSenha", novaSenha);
        return comCorpo(put("/api/usuarios/eu/senha"), sessao, corpo);
    }

    private MockHttpServletRequestBuilder excluir(Cookie sessao, String senhaAtual) {
        Map<String, Object> corpo = new HashMap<>();
        corpo.put("senhaAtual", senhaAtual);
        return comCorpo(post("/api/usuarios/eu/exclusao"), sessao, corpo);
    }

    private MockHttpServletRequestBuilder alterarSituacao(Cookie sessao, long id, Object corpo) {
        return comCorpo(put("/api/usuarios/{id}/situacao", id), sessao, corpo);
    }

    private MockHttpServletRequestBuilder login(String email, String senha) {
        return post("/api/auth/login").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("email", email, "senha", senha)));
    }

    private static Map<String, Object> situacao(Boolean ativo, String motivo) {
        Map<String, Object> corpo = new HashMap<>();
        corpo.put("ativo", ativo);
        if (motivo != null) {
            corpo.put("motivo", motivo);
        }
        return corpo;
    }

    private long maria() {
        return gravarUsuario("Maria Souza", "maria@exemplo.com", SENHA, "CIDADAO");
    }

    private long joana(String perfil) {
        return gravarUsuario("Joana Lima", "joana@exemplo.com", SENHA, perfil);
    }

    private long admin() {
        return gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", SENHA, "ADMIN");
    }

    private Map<String, Object> usuarioNoBanco(long id) {
        return jdbc.queryForMap("SELECT * FROM usuario WHERE id = ?", id);
    }

    private boolean ativo(long id) {
        return jdbc.queryForObject("SELECT ativo FROM usuario WHERE id = ?", Boolean.class, id);
    }

    private List<Map<String, Object>> registrosDeSituacao() {
        return jdbc.queryForList("SELECT usuario_id, acao, autor_id, decidido_em, motivo FROM decisao_usuario ORDER BY id");
    }

    private long contarRegistrosDeSituacao() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM decisao_usuario", Long.class);
    }

    private static long numero(Object valor) {
        return ((Number) valor).longValue();
    }

    // ---------- PUT /api/usuarios/eu (UC-06) ----------

    @Test
    @DisplayName("RF-05 / CA-2, CA-5, RS-12: alterar o nome responde 200 com os dados; e-mail, data e perfil do corpo não têm efeito")
    void atualizarEu_deveAlterarSoONome() throws Exception {
        long id = maria();
        Map<String, Object> corpo = new HashMap<>();
        corpo.put("nome", "Maria Souza Lima");
        corpo.put("email", "outra@exemplo.com");
        corpo.put("dataNascimento", "2015-01-01");
        corpo.put("perfil", "ADMIN");
        corpo.put("id", 999);

        mvc.perform(atualizarEu(entrar("maria@exemplo.com", SENHA), corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Maria Souza Lima"))
                .andExpect(jsonPath("$.email").value("maria@exemplo.com"))
                .andExpect(jsonPath("$.perfil").value("CIDADAO"))
                .andExpect(jsonPath("$.senha").doesNotExist());

        Map<String, Object> gravada = usuarioNoBanco(id);
        assertThat(gravada.get("nome")).isEqualTo("Maria Souza Lima");
        assertThat(gravada.get("email")).isEqualTo("maria@exemplo.com");
        assertThat(gravada.get("data_nascimento").toString()).isEqualTo("1990-05-10");
        assertThat(gravada.get("perfil")).isEqualTo("CIDADAO");
    }

    @ParameterizedTest(name = "{0} caracteres")
    @ValueSource(ints = {0, 1, 121})
    @DisplayName("RS-16: nome fora de 2 a 120 caracteres responde 400 em campos.nome e nada muda")
    void atualizarEu_deveResponder400_quandoNomeInvalido(int tamanho) throws Exception {
        long id = maria();

        mvc.perform(atualizarEu(entrar("maria@exemplo.com", SENHA), Map.of("nome", "a".repeat(tamanho))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.nome").exists());

        assertThat(usuarioNoBanco(id).get("nome")).isEqualTo("Maria Souza");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"  M  ", " a", "   ", " M "})
    @DisplayName("RS-16, RF-05 / CA-2: na edição, o nome aparado com menos de 2 caracteres responde 400 em campos.nome e nada muda")
    void atualizarEu_deveResponder400_quandoNomeAparadoCurto(String nome) throws Exception {
        long id = maria();

        mvc.perform(atualizarEu(entrar("maria@exemplo.com", SENHA), Map.of("nome", nome)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.nome").value("O nome deve ter de 2 a 120 caracteres."));

        assertThat(usuarioNoBanco(id).get("nome")).isEqualTo("Maria Souza");
    }

    @Test
    @DisplayName("RS-06, RS-08: sem sessão, alterar os dados responde 401; sem o token CSRF, 403; e nada muda")
    void atualizarEu_deveResponder401E403() throws Exception {
        long id = maria();

        mvc.perform(atualizarEu(null, Map.of("nome", "Outro Nome"))).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/usuarios/eu").cookie(entrar("maria@exemplo.com", SENHA))
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("nome", "Outro Nome"))))
                .andExpect(status().isForbidden());

        assertThat(usuarioNoBanco(id).get("nome")).isEqualTo("Maria Souza");
    }

    // ---------- PUT /api/usuarios/eu/senha (UC-07) ----------

    @Test
    @DisplayName("RF-05 / CA-3, RS-07: trocar a senha responde 200 sem corpo e com cookie novo; a nova entra e a antiga recebe 401")
    void alterarSenha_deveResponder200ComCookieNovo_eTrocarASenha() throws Exception {
        maria();

        MvcResult resultado = mvc.perform(trocarSenha(entrar("maria@exemplo.com", SENHA), SENHA, NOVA_SENHA))
                .andExpect(status().isOk())
                .andReturn();

        assertThat(resultado.getResponse().getContentAsString()).isEmpty();
        String cookie = setCookie(resultado, COOKIE_DE_SESSAO);
        assertThat(cookie).contains("HttpOnly", "Secure", "SameSite=Strict", "Path=/api").doesNotContain("Max-Age=0");
        mvc.perform(get("/api/usuarios/eu").cookie(new Cookie(COOKIE_DE_SESSAO, valorDoCookie(cookie))))
                .andExpect(status().isOk());
        mvc.perform(login("maria@exemplo.com", NOVA_SENHA)).andExpect(status().isOk());
        mvc.perform(login("maria@exemplo.com", SENHA)).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("RS-40: a troca de senha encerra as outras sessões e mantém a que fez a troca")
    void alterarSenha_deveEncerrarAsOutrasSessoes() throws Exception {
        long id = maria();
        Cookie outroNavegador = entrar("maria@exemplo.com", SENHA);
        Cookie quemTroca = entrar("maria@exemplo.com", SENHA);
        relogio.avancar(Duration.ofSeconds(2));

        MvcResult resultado = mvc.perform(trocarSenha(quemTroca, SENHA, NOVA_SENHA)).andExpect(status().isOk()).andReturn();
        Cookie novo = new Cookie(COOKIE_DE_SESSAO, valorDoCookie(setCookie(resultado, COOKIE_DE_SESSAO)));

        mvc.perform(get("/api/usuarios/eu").cookie(outroNavegador)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/usuarios/eu").cookie(quemTroca)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/usuarios/eu").cookie(novo)).andExpect(status().isOk());
        assertThat(usuarioNoBanco(id).get("senha_alterada_em")).isNotNull();
    }

    @Test
    @DisplayName("RS-40: troca de senha com a senha atual errada não emite cookie nem encerra sessões")
    void alterarSenha_comSenhaAtualErrada_naoDeveEmitirCookieNemEncerrarSessoes() throws Exception {
        long id = maria();
        Cookie sessao = entrar("maria@exemplo.com", SENHA);
        relogio.avancar(Duration.ofSeconds(2));

        MvcResult resultado = mvc.perform(trocarSenha(sessao, "Errada#2026x", NOVA_SENHA))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.senhaAtual").value(MENSAGEM_SENHA_ATUAL))
                .andReturn();

        assertThat(resultado.getResponse().getHeaders("Set-Cookie")).noneMatch(c -> c.startsWith(COOKIE_DE_SESSAO + "="));
        mvc.perform(get("/api/usuarios/eu").cookie(sessao)).andExpect(status().isOk());
        assertThat(usuarioNoBanco(id).get("senha_alterada_em")).isNull();
        mvc.perform(login("maria@exemplo.com", SENHA)).andExpect(status().isOk());
    }

    static Stream<Arguments> novasSenhasForaDaPolitica() {
        return Stream.of(
                Arguments.of("Travessia2027", MENSAGEM_COMPOSICAO),
                Arguments.of("travessia#2027", MENSAGEM_COMPOSICAO),
                Arguments.of("Travessiá#2027", MENSAGEM_ACENTOS),
                Arguments.of("Aa1!" + "b".repeat(69), MENSAGEM_MAXIMO));
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("novasSenhasForaDaPolitica")
    @DisplayName("RS-02: troca de senha aplica a mesma política")
    void alterarSenha_deveResponder400_quandoNovaSenhaForaDaPolitica(String novaSenha, String mensagem) throws Exception {
        maria();

        mvc.perform(trocarSenha(entrar("maria@exemplo.com", SENHA), SENHA, novaSenha))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.novaSenha").value(mensagem));

        mvc.perform(login("maria@exemplo.com", SENHA)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RS-04, RS-32: cinco senhas atuais com caractere fora do conjunto bloqueiam a troca e a exclusão")
    void senhaAtualForaDoConjunto_deveContarFalha_eBloquearATrocaEAExclusao() throws Exception {
        long id = maria();
        Cookie sessao = entrar("maria@exemplo.com", SENHA);
        for (int i = 0; i < 5; i++) {
            mvc.perform(trocarSenha(sessao, "Tsugirá#2026a", NOVA_SENHA))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.senhaAtual").value(MENSAGEM_SENHA_ATUAL));
        }

        mvc.perform(trocarSenha(sessao, SENHA, NOVA_SENHA)).andExpect(status().isTooManyRequests());
        mvc.perform(excluir(sessao, SENHA)).andExpect(status().isTooManyRequests());

        assertThat(contarUsuarios()).isEqualTo(1);
        assertThat(usuarioNoBanco(id).get("senha_alterada_em")).isNull();
    }

    @Test
    @DisplayName("RS-06, RS-08: trocar a senha sem sessão responde 401 e sem o token CSRF, 403")
    void alterarSenha_deveResponder401E403() throws Exception {
        maria();

        mvc.perform(trocarSenha(null, SENHA, NOVA_SENHA)).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/usuarios/eu/senha").cookie(entrar("maria@exemplo.com", SENHA))
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("senhaAtual", SENHA, "novaSenha", NOVA_SENHA))))
                .andExpect(status().isForbidden());

        mvc.perform(login("maria@exemplo.com", SENHA)).andExpect(status().isOk());
    }

    // ---------- POST /api/usuarios/eu/exclusao (UC-08) ----------

    private long oportunidadeDe(long organizacao, String titulo) {
        return gravarOportunidade(organizacao, titulo, "Inclusão digital", "MULHERES", "Recife");
    }

    @Test
    @DisplayName("RF-27 / CA-1 a CA-3, RS-07, RS-37: excluir a conta do CIDADAO responde 204, apaga o cookie, as inscrições e o pedido de redefinição, e o e-mail fica livre")
    void excluirConta_deveApagarTudoDoCidadao() throws Exception {
        long id = maria();
        long organizacao = gravarOrganizacao(joana("ORGANIZACAO"), "Coletivo Travessia", "APROVADA", null);
        long oportunidade = oportunidadeDe(organizacao, "Curso de informática básica");
        jdbc.update("INSERT INTO inscricao (usuario_id, oportunidade_id, mensagem, status, criado_em) "
                + "VALUES (?, ?, NULL, 'ACEITA', NOW())", id, oportunidade);
        jdbc.update("INSERT INTO redefinicao_senha (usuario_id, token_hash, vence_em) VALUES (?, ?, ?)",
                id, "a".repeat(64), LocalDateTime.now(relogio).plusMinutes(30));
        Cookie sessao = entrar("maria@exemplo.com", SENHA);

        MvcResult resultado = mvc.perform(excluir(sessao, SENHA)).andExpect(status().isNoContent()).andReturn();

        assertThat(setCookie(resultado, COOKIE_DE_SESSAO)).contains("Max-Age=0");
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE id = ?", Long.class, id)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM inscricao", Long.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM redefinicao_senha", Long.class)).isZero();
        mvc.perform(login("maria@exemplo.com", SENHA)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/usuarios/eu").cookie(sessao)).andExpect(status().isUnauthorized());
        // RF-27 / CA-2: o e-mail fica livre para um novo cadastro
        cadastrar("Maria Souza", "maria@exemplo.com", SENHA);
    }

    @Test
    @DisplayName("RS-50, RF-27 / CA-11: excluir a conta da organização deixa um registro REMOVIDA por oportunidade e a versão somada")
    void excluirConta_daOrganizacao_deveRemoverCadaOportunidadeERegistrar() throws Exception {
        long responsavel = joana("ORGANIZACAO");
        long organizacao = gravarOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);
        long primeira = oportunidadeDe(organizacao, "Curso de informática básica");
        long segunda = oportunidadeDe(organizacao, "Oficina de currículo");
        long jaRemovida = oportunidadeDe(organizacao, "Feira de empreendedorismo");
        jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", jaRemovida);
        long adminId = admin();

        mvc.perform(excluir(entrar("joana@exemplo.com", SENHA), SENHA)).andExpect(status().isNoContent());

        assertThat(jdbc.queryForList("SELECT removida FROM oportunidade", Boolean.class)).containsOnly(true);
        assertThat(jdbc.queryForList("SELECT versao FROM oportunidade WHERE id IN (?, ?)", Long.class, primeira, segunda))
                .containsOnly(1L);
        assertThat(jdbc.queryForObject("SELECT versao FROM oportunidade WHERE id = ?", Long.class, jaRemovida)).isZero();
        List<Map<String, Object>> registros = jdbc.queryForList(
                "SELECT oportunidade_id, acao, autor_id, autor_perfil, motivo FROM decisao_oportunidade ORDER BY oportunidade_id");
        assertThat(registros).extracting(r -> numero(r.get("oportunidade_id"))).containsExactly(primeira, segunda);
        assertThat(registros).extracting(r -> r.get("acao")).containsOnly("REMOVIDA");
        assertThat(registros).extracting(r -> r.get("autor_perfil")).containsOnly("ORGANIZACAO");
        assertThat(registros).extracting(r -> numero(r.get("autor_id"))).containsOnly(responsavel);
        assertThat(registros).extracting(r -> r.get("motivo")).containsOnly((Object) null);
        // RF-27 / CA-6 e ADR-014: a organização fica sem responsável, e o ADMIN continua lendo o histórico dela
        assertThat(jdbc.queryForObject("SELECT usuario_id FROM organizacao WHERE id = ?", Long.class, organizacao)).isNull();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE id = ?", Long.class, responsavel)).isZero();
        mvc.perform(get("/api/oportunidades/{id}", primeira)).andExpect(status().isNotFound());
        mvc.perform(get("/api/organizacoes/{id}/decisoes", organizacao).cookie(sessaoPorToken(adminId))).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RS-52, RS-32: no banco, a exclusão da conta deixa o CNPJ nulo na organização e no histórico, que mantém a conferência")
    void excluirConta_daOrganizacao_deveDeixarCnpjNuloNoBanco_eManterConferencia() throws Exception {
        String cnpj = "11222333000181";
        LocalDateTime decididoEm = LocalDateTime.of(2026, 11, 20, 10, 30);
        long organizacao = gravarOrganizacao(joana("ORGANIZACAO"), "Coletivo Travessia", "APROVADA", cnpj);
        jdbc.update("INSERT INTO decisao_organizacao (organizacao_id, decisao, autor_id, decidido_em, nome, cnpj) "
                + "VALUES (?, 'APROVADA', ?, ?, 'Coletivo Travessia', ?)", organizacao, admin(), decididoEm, cnpj);
        long decisao = jdbc.queryForObject("SELECT MAX(id) FROM decisao_organizacao", Long.class);
        jdbc.update("INSERT INTO decisao_conferencia (decisao_id, conferencia) VALUES (?, 'CNPJ_CONFERIDO')", decisao);

        mvc.perform(excluir(entrar("joana@exemplo.com", SENHA), SENHA)).andExpect(status().isNoContent());

        assertThat(jdbc.queryForObject("SELECT cnpj FROM organizacao WHERE id = ?", String.class, organizacao)).isNull();
        Map<String, Object> registro = jdbc.queryForMap("SELECT cnpj, decidido_em FROM decisao_organizacao WHERE id = ?", decisao);
        assertThat(registro.get("cnpj")).isNull();
        assertThat(registro.get("decidido_em")).isEqualTo(decididoEm);
        assertThat(jdbc.queryForList("SELECT conferencia FROM decisao_conferencia WHERE decisao_id = ?", String.class, decisao))
                .containsExactly("CNPJ_CONFERIDO");
    }

    @Test
    @DisplayName("RF-27 / CA-4: senha atual errada na exclusão responde 400 em campos.senhaAtual, e a conta continua")
    void excluirConta_deveResponder400_quandoSenhaAtualErrada() throws Exception {
        maria();
        Cookie sessao = entrar("maria@exemplo.com", SENHA);

        mvc.perform(excluir(sessao, "Errada#2026x"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.senhaAtual").value(MENSAGEM_SENHA_ATUAL));

        assertThat(contarUsuarios()).isEqualTo(1);
        mvc.perform(get("/api/usuarios/eu").cookie(sessao)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RF-27 / CA-7, RS-10, RS-08: o ADMIN recebe 403 e a conta continua; sem sessão, 401; sem o token CSRF, 403")
    void excluirConta_deveResponder403ParaOAdmin_e401SemSessao() throws Exception {
        admin();
        maria();

        mvc.perform(excluir(entrar("carla.admin@exemplo.com", SENHA), SENHA)).andExpect(status().isForbidden());
        mvc.perform(excluir(null, SENHA)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/usuarios/eu/exclusao").cookie(entrar("maria@exemplo.com", SENHA))
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("senhaAtual", SENHA))))
                .andExpect(status().isForbidden());

        assertThat(contarUsuarios()).isEqualTo(2);
        mvc.perform(login("carla.admin@exemplo.com", SENHA)).andExpect(status().isOk());
    }

    // ---------- GET /api/usuarios (UC-31) ----------

    @Test
    @DisplayName("RF-25 / CA-1, RS-22: a lista de usuários traz o resumo, sem senha nem data de nascimento")
    void listar_deveTrazerOResumoDosUsuarios() throws Exception {
        long adminId = admin();
        maria();

        String corpo = mvc.perform(get("/api/usuarios").cookie(sessaoPorToken(adminId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(2))
                .andExpect(jsonPath("$.conteudo[0].email").value("carla.admin@exemplo.com"))
                .andExpect(jsonPath("$.conteudo[1].nome").value("Maria Souza"))
                .andExpect(jsonPath("$.conteudo[1].perfil").value("CIDADAO"))
                .andExpect(jsonPath("$.conteudo[1].ativo").value(true))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(corpo).doesNotContain("senha", "dataNascimento", "1990-05-10", "$2");
    }

    @Test
    @DisplayName("RS-26: a lista de usuários limita o tamanho a 50 e ignora o sort do cliente")
    void listar_deveLimitarOTamanhoEIgnorarOSort() throws Exception {
        long adminId = admin();
        maria();

        mvc.perform(get("/api/usuarios").param("size", "100").param("sort", "email,desc").cookie(sessaoPorToken(adminId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tamanho").value(50))
                .andExpect(jsonPath("$.conteudo[0].email").value("carla.admin@exemplo.com"));
    }

    @Test
    @DisplayName("RF-25 / CA-5, RS-10: CIDADAO e ORGANIZACAO recebem 403 na lista; sem sessão, 401")
    void listar_deveResponder403E401() throws Exception {
        maria();
        joana("ORGANIZACAO");

        mvc.perform(get("/api/usuarios").cookie(entrar("maria@exemplo.com", SENHA))).andExpect(status().isForbidden());
        mvc.perform(get("/api/usuarios").cookie(entrar("joana@exemplo.com", SENHA))).andExpect(status().isForbidden());
        mvc.perform(get("/api/usuarios")).andExpect(status().isUnauthorized());
    }

    // ---------- PUT /api/usuarios/{id}/situacao (UC-32, RS-51) ----------

    @Test
    @DisplayName("RS-51: desativar e reativar deixam um registro cada, com o ADMIN da sessão e o relógio do servidor")
    void alterarSituacao_deveDesativarEReativar_eRegistrar() throws Exception {
        long id = maria();
        long adminId = admin();
        Cookie sessaoDoAdmin = sessaoPorToken(adminId);
        LocalDateTime antes = LocalDateTime.now(relogio);

        mvc.perform(alterarSituacao(sessaoDoAdmin, id, situacao(false, MOTIVO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(false))
                .andExpect(jsonPath("$.motivo").doesNotExist());
        // RF-25 / CA-2: o login com a senha certa passa a responder 401
        mvc.perform(login("maria@exemplo.com", SENHA)).andExpect(status().isUnauthorized());
        relogio.avancar(Duration.ofMinutes(5));
        mvc.perform(alterarSituacao(sessaoDoAdmin, id, situacao(true, null)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(true));
        // RF-25 / CA-3
        mvc.perform(login("maria@exemplo.com", SENHA)).andExpect(status().isOk());

        List<Map<String, Object>> registros = registrosDeSituacao();
        assertThat(registros).extracting(r -> r.get("acao")).containsExactly("DESATIVAR", "REATIVAR");
        assertThat(registros).extracting(r -> numero(r.get("usuario_id"))).containsOnly(id);
        assertThat(registros).extracting(r -> numero(r.get("autor_id"))).containsOnly(adminId);
        assertThat(registros).extracting(r -> r.get("motivo")).containsExactly(MOTIVO, null);
        assertThat((LocalDateTime) registros.get(0).get("decidido_em")).isCloseTo(antes, within(1, ChronoUnit.SECONDS));
        assertThat((LocalDateTime) registros.get(1).get("decidido_em")).isCloseTo(antes.plusMinutes(5), within(1, ChronoUnit.SECONDS));
    }

    @Test
    @DisplayName("RS-37, RF-25 / CA-2: desativar apaga o pedido de redefinição pendente; reativada em 30 minutos, o link antigo não vale")
    void alterarSituacao_desativar_deveApagarOPedidoDeRedefinicaoPendente() throws Exception {
        long id = maria();
        Cookie sessaoDoAdmin = sessaoPorToken(admin());
        mvc.perform(post("/api/auth/senha/pedido").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("email", "maria@exemplo.com")))).andExpect(status().isAccepted());
        String token = remetente.proximo().token();

        mvc.perform(alterarSituacao(sessaoDoAdmin, id, situacao(false, MOTIVO))).andExpect(status().isOk());

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM redefinicao_senha WHERE usuario_id = ?", Long.class, id)).isZero();
        relogio.avancar(Duration.ofMinutes(10));
        mvc.perform(alterarSituacao(sessaoDoAdmin, id, situacao(true, null))).andExpect(status().isOk());
        // dentro dos 30 minutos do link, mas o pedido foi apagado na desativação (RS-37: a mesma resposta do link que não vale)
        mvc.perform(post("/api/auth/senha/redefinicao").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("token", token, "senha", NOVA_SENHA))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.token").value("Este link não vale mais. Peça um novo."));
        mvc.perform(login("maria@exemplo.com", SENHA)).andExpect(status().isOk());
    }

    static Stream<Arguments> motivosRecusados() {
        return Stream.of(
                Arguments.of("sem o campo", null, "Informe o motivo."),
                Arguments.of("vazio", "", "Informe o motivo."),
                Arguments.of("só espaços", "     ", "Informe o motivo."),
                Arguments.of("7 caracteres", "Mudança", "O motivo deve ter de 10 a 500 caracteres."),
                Arguments.of("501 caracteres", "a".repeat(501), "O motivo deve ter de 10 a 500 caracteres."));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("motivosRecusados")
    @DisplayName("RS-51: desativar sem motivo válido responde 400 em campos.motivo, e a conta continua ativa")
    void alterarSituacao_deveResponder400_quandoMotivoInvalido(String caso, String motivo, String mensagem) throws Exception {
        long id = maria();

        mvc.perform(alterarSituacao(sessaoPorToken(admin()), id, situacao(false, motivo)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.motivo").value(mensagem));

        assertThat(ativo(id)).isTrue();
        assertThat(contarRegistrosDeSituacao()).isZero();
    }

    @ParameterizedTest(name = "{0} caracteres")
    @ValueSource(ints = {10, 500})
    @DisplayName("RS-51: o motivo com 10 e com 500 caracteres é aceito")
    void alterarSituacao_deveAceitarMotivoNosLimites(int tamanho) throws Exception {
        long id = maria();

        mvc.perform(alterarSituacao(sessaoPorToken(admin()), id, situacao(false, "m".repeat(tamanho)))).andExpect(status().isOk());

        assertThat(ativo(id)).isFalse();
        assertThat(registrosDeSituacao()).extracting(r -> r.get("motivo")).containsExactly("m".repeat(tamanho));
    }

    @Test
    @DisplayName("RS-51: repetir o pedido não deixa segundo registro")
    void alterarSituacao_repetido_naoDeveDeixarSegundoRegistro() throws Exception {
        long id = maria();
        long jaAtiva = joana("CIDADAO");
        Cookie sessaoDoAdmin = sessaoPorToken(admin());

        mvc.perform(alterarSituacao(sessaoDoAdmin, id, situacao(false, MOTIVO))).andExpect(status().isOk());
        mvc.perform(alterarSituacao(sessaoDoAdmin, id, situacao(false, MOTIVO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(false));
        mvc.perform(alterarSituacao(sessaoDoAdmin, jaAtiva, situacao(true, null))).andExpect(status().isOk());

        assertThat(contarRegistrosDeSituacao()).isEqualTo(1);
    }

    @Test
    @DisplayName("RS-51, RS-12: o registro grava o ADMIN da sessão e o relógio do servidor, mesmo com autor, data e ação no corpo")
    void alterarSituacao_deveIgnorarAutorDataEAcaoDoCorpo() throws Exception {
        long id = maria();
        long adminId = admin();
        Map<String, Object> corpo = situacao(false, MOTIVO);
        corpo.put("autorId", 424242);
        corpo.put("decididoEm", "2020-01-01T00:00:00");
        corpo.put("acao", "REATIVAR");
        corpo.put("usuarioId", 434343);

        mvc.perform(alterarSituacao(sessaoPorToken(adminId), id, corpo)).andExpect(status().isOk());

        Map<String, Object> registro = registrosDeSituacao().get(0);
        assertThat(numero(registro.get("autor_id"))).isEqualTo(adminId);
        assertThat(numero(registro.get("usuario_id"))).isEqualTo(id);
        assertThat(registro.get("acao")).isEqualTo("DESATIVAR");
        assertThat((LocalDateTime) registro.get("decidido_em")).isCloseTo(LocalDateTime.now(relogio), within(1, ChronoUnit.SECONDS));
    }

    @Test
    @DisplayName("RS-51, RS-10, RS-08: quem não é ADMIN, quem não tem sessão e quem não envia o token CSRF não desativa nem deixa registro")
    void alterarSituacao_semPermissao_naoDeveDesativarNemRegistrar() throws Exception {
        long id = maria();
        long adminId = admin();
        joana("ORGANIZACAO");

        mvc.perform(alterarSituacao(entrar("maria@exemplo.com", SENHA), id, situacao(false, MOTIVO))).andExpect(status().isForbidden());
        mvc.perform(alterarSituacao(entrar("joana@exemplo.com", SENHA), id, situacao(false, MOTIVO))).andExpect(status().isForbidden());
        mvc.perform(alterarSituacao(null, id, situacao(false, MOTIVO))).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/usuarios/{id}/situacao", id).cookie(sessaoPorToken(adminId))
                        .contentType(MediaType.APPLICATION_JSON).content(json(situacao(false, MOTIVO))))
                .andExpect(status().isForbidden());

        assertThat(ativo(id)).isTrue();
        assertThat(contarRegistrosDeSituacao()).isZero();
    }

    @Test
    @DisplayName("RS-51: desativar a própria conta responde 409 e não deixa registro (RF-25 / CA-4)")
    void alterarSituacao_daPropriaConta_deveResponder409() throws Exception {
        long adminId = admin();

        mvc.perform(alterarSituacao(sessaoPorToken(adminId), adminId, situacao(false, MOTIVO)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Você não pode desativar a própria conta."));

        assertThat(ativo(adminId)).isTrue();
        assertThat(contarRegistrosDeSituacao()).isZero();
    }

    @Test
    @DisplayName("RF-25 / CA-6, RS-16: usuário inexistente responde 404 e corpo sem ativo, 400 em campos.ativo")
    void alterarSituacao_deveResponder404E400() throws Exception {
        long id = maria();
        Cookie sessaoDoAdmin = sessaoPorToken(admin());

        mvc.perform(alterarSituacao(sessaoDoAdmin, 999_999_999L, situacao(false, MOTIVO))).andExpect(status().isNotFound());
        mvc.perform(alterarSituacao(sessaoDoAdmin, id, Map.of("motivo", MOTIVO)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.ativo").exists());

        assertThat(ativo(id)).isTrue();
        assertThat(contarRegistrosDeSituacao()).isZero();
    }

    @Test
    @DisplayName("RS-51, RS-22: a lista de usuários não traz o motivo nem o autor da desativação")
    void listar_naoDeveTrazerMotivoNemAutorDaDesativacao() throws Exception {
        long id = maria();
        Cookie sessaoDoAdmin = sessaoPorToken(admin());
        mvc.perform(alterarSituacao(sessaoDoAdmin, id, situacao(false, MOTIVO))).andExpect(status().isOk());

        String corpo = mvc.perform(get("/api/usuarios").cookie(sessaoDoAdmin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(corpo).doesNotContain(MOTIVO, "motivo", "autor", "decididoEm");
    }

    @Test
    @DisplayName("RS-33, RS-51: desativar não escreve o motivo, o nome nem o e-mail no log")
    void alterarSituacao_naoDeveEscreverDadosNoLog(CapturedOutput saida) throws Exception {
        long id = maria();

        mvc.perform(alterarSituacao(sessaoPorToken(admin()), id, situacao(false, MOTIVO))).andExpect(status().isOk());

        assertThat(saida.getAll()).doesNotContain(MOTIVO, "maria@exemplo.com", "Maria Souza");
    }
}
