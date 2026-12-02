package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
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
}
