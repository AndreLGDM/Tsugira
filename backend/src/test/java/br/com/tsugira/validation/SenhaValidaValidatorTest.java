package br.com.tsugira.validation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Set;
import java.util.stream.Stream;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;

/** O SenhaValidaValidator sozinho, sem Spring: isValid pela anotação @SenhaValida e conferivel (RS-02, RS-03). */
class SenhaValidaValidatorTest {

    private static final String ESPACOS = "A senha não pode ter espaços.";
    private static final String ACENTOS = "A senha não pode ter acentos.";
    private static final String ESPACOS_E_ACENTOS = "A senha não pode ter espaços nem acentos.";
    private static final String OUTRO_CARACTERE = "Use só letras sem acento, números e símbolos do teclado.";
    private static final String MINIMO = "A senha deve ter pelo menos 8 caracteres.";
    private static final String MAXIMO = "A senha pode ter até 72 caracteres.";
    private static final String COMPOSICAO = "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.";

    /** Os 32 símbolos da lista da OWASP: os caracteres de ! a ~ que não são letra nem algarismo. */
    static final String SIMBOLOS = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";

    // 72 caracteres de ! a ~, com maiúscula, minúscula, número e símbolo
    private static final String SENHA_72 = "Aa1!" + "b".repeat(68);

    private record ComSenha(@SenhaValida String senha) {
    }

    private static ValidatorFactory fabrica;
    private static Validator validator;

    @BeforeAll
    static void criarValidator() {
        fabrica = Validation.buildDefaultValidatorFactory();
        validator = fabrica.getValidator();
    }

    @AfterAll
    static void fecharFabrica() {
        fabrica.close();
    }

    /** A mensagem da recusa, ou null quando a senha é aceita; nunca mais de uma mensagem. */
    private static String mensagem(String senha) {
        Set<ConstraintViolation<ComSenha>> violacoes = validator.validate(new ComSenha(senha));
        assertThat(violacoes).hasSizeLessThanOrEqualTo(1);
        return violacoes.isEmpty() ? null : violacoes.iterator().next().getMessage();
    }

    static Stream<String> simbolos() {
        return SIMBOLOS.chars().mapToObj(c -> String.valueOf((char) c));
    }

    @ParameterizedTest(name = "Abcdef1{0}")
    @MethodSource("simbolos")
    @DisplayName("RS-02: cada um dos 32 símbolos conta como símbolo")
    void isValid_deveAceitar_quandoSimboloEhUmDos32(String simbolo) {
        assertThat(SIMBOLOS).hasSize(32);

        assertThat(mensagem("Abcdef1" + simbolo)).isNull();
    }

    static Stream<Arguments> caracteresForaDoConjunto() {
        return Stream.of(
                Arguments.of("Tsugira 2026!", ESPACOS),
                Arguments.of("Tsugira\t2026!", ESPACOS),
                Arguments.of("Tsugira 2026!", ESPACOS),
                Arguments.of("Tsugirá#2026", ACENTOS),
                Arguments.of("Coraçao#2026", ACENTOS),
                Arguments.of("Tsugirá 2026!", ESPACOS_E_ACENTOS),
                Arguments.of("Tsugira#2026€", OUTRO_CARACTERE),
                Arguments.of("Tsugirá#2026€", OUTRO_CARACTERE),
                Arguments.of("Tsugira 2026!€", OUTRO_CARACTERE),
                Arguments.of("Abcd123#º", OUTRO_CARACTERE),
                Arguments.of("Abcd123#😀", OUTRO_CARACTERE));
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("caracteresForaDoConjunto")
    @DisplayName("RS-02, RF-01 / CA-17: espaço, acento e outro caractere recebem a mensagem certa")
    void isValid_deveRecusarComMensagemDeCaractere_quandoForaDoConjunto(String senha, String esperada) {
        assertThat(mensagem(senha)).isEqualTo(esperada);
    }

    @Test
    @DisplayName("RS-02: o caractere vem antes do mínimo: senha curta com acento e espaço recebe a mensagem de caractere")
    void isValid_deveConferirCaractereAntesDoMinimo() {
        assertThat(mensagem("Aç 1")).isEqualTo(ESPACOS_E_ACENTOS);
        assertThat(mensagem("a b")).isEqualTo(ESPACOS);
    }

    @Test
    @DisplayName("RS-02: o caractere vem antes do máximo: 73 caracteres com um acento recebem a mensagem de acento")
    void isValid_deveConferirCaractereAntesDoMaximo() {
        assertThat(mensagem("Aa1!" + "b".repeat(68) + "á")).isEqualTo(ACENTOS);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Abc#123", "a", ""})
    @DisplayName("RS-02, RF-01 / CA-3: menos de 8 caracteres recebe a mensagem do mínimo")
    void isValid_deveRecusarComMensagemDoMinimo_quandoCurta(String senha) {
        assertThat(mensagem(senha)).isEqualTo(MINIMO);
    }

    @Test
    @DisplayName("RS-02: senha nula recebe a mensagem do mínimo")
    void isValid_deveRecusarComMensagemDoMinimo_quandoNula() {
        assertThat(mensagem(null)).isEqualTo(MINIMO);
    }

    @Test
    @DisplayName("RS-02, RF-01 / CA-7: 73 caracteres válidos recebem \"A senha pode ter até 72 caracteres.\"")
    void isValid_deveRecusarComMensagemDoMaximo_quandoAcimaDe72() {
        assertThat(mensagem(SENHA_72 + "c")).isEqualTo(MAXIMO);
    }

    @Test
    @DisplayName("RS-02: o máximo vem antes da composição: 73 caracteres sem símbolo recebem a mensagem do máximo")
    void isValid_deveConferirMaximoAntesDaComposicao() {
        assertThat(mensagem("Aa1" + "b".repeat(70))).isEqualTo(MAXIMO);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"12345678", "abcdefgh", "abcdefg1", "abcdef1!", "ABCDEF1!", "Abcdefg!", "Abcdefg1", "!!!!!!!!"})
    @DisplayName("RS-02, RF-01 / CA-7: sem maiúscula, sem minúscula, sem número ou sem símbolo recebe a mensagem da composição")
    void isValid_deveRecusarComMensagemDaComposicao_quandoFaltaUmaClasse(String senha) {
        assertThat(mensagem(senha)).isEqualTo(COMPOSICAO);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Abcdef1!", "Abcdef1_", "Abcdef1-", "Tsugira#2026a", "Travessia#2027"})
    @DisplayName("RS-02, RF-01 / CA-7: senha com maiúscula, minúscula, número e símbolo, de 8 caracteres em diante, é aceita")
    void isValid_deveAceitar_quandoCumpreAPolitica(String senha) {
        assertThat(mensagem(senha)).isNull();
    }

    @Test
    @DisplayName("RS-02: 72 caracteres válidos são aceitos")
    void isValid_deveAceitar_quandoTem72Caracteres() {
        assertThat(SENHA_72).hasSize(72);

        assertThat(mensagem(SENHA_72)).isNull();
    }

    // ---------- conferivel: a senha existente, no login (RS-03) ----------

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"abcdefg1", "Tsugira#2026a", "a", "!~"})
    @DisplayName("RF-04 / CA-10, RS-02: conferivel não confere tamanho mínimo nem composição")
    void conferivel_deveSerVerdadeiro_quandoSoTemCaracteresDoConjunto(String senha) {
        assertThat(SenhaValidaValidator.conferivel(senha)).isTrue();
    }

    @Test
    @DisplayName("RS-03, ADR-022: conferivel aceita 72 caracteres e recusa 73")
    void conferivel_deveRecusar_quandoAcimaDe72Caracteres() {
        assertThat(SenhaValidaValidator.conferivel(SENHA_72)).isTrue();
        assertThat(SenhaValidaValidator.conferivel(SENHA_72 + "c")).isFalse();
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Ação2026#", "Tsugirá#2026", "Tsugira 2026!", "Tsugira\t2026!", "Tsugira#2026€", "Abcd123#º"})
    @DisplayName("RF-04 / CA-9, RS-03: conferivel é falso com caractere fora do conjunto")
    void conferivel_deveSerFalso_quandoTemCaractereForaDoConjunto(String senha) {
        assertThat(SenhaValidaValidator.conferivel(senha)).isFalse();
    }

    @Test
    @DisplayName("RS-03: conferivel é falso com senha nula")
    void conferivel_deveSerFalso_quandoNula() {
        assertThat(SenhaValidaValidator.conferivel(null)).isFalse();
    }
}
