package br.com.tsugira.validation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Set;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** O LinkValidoValidator sozinho, sem Spring, pela anotação @LinkValido (RS-21, ADR-034, LK-1 a LK-4). */
class LinkValidoValidatorTest {

    private static final String MENSAGEM_HTTP = "Endereços com http:// não são aceitos. Use um que comece com https://.";
    private static final String MENSAGEM_INVALIDO = "Digite um endereço válido, como https://exemplo.org.";

    // o tamanho é completado no caminho, para o nome de servidor continuar comum
    private static final String LINK_255 = "https://exemplo.org/" + "a".repeat(235);
    private static final String LINK_256 = LINK_255 + "a";

    private record ComLink(@LinkValido String link) {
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

    /** A mensagem da recusa, ou null quando o link é aceito; nunca mais de uma mensagem (LK-3). */
    private static String mensagem(String link) {
        Set<ConstraintViolation<ComLink>> violacoes = validator.validate(new ComLink(link));
        assertThat(violacoes).hasSizeLessThanOrEqualTo(1);
        return violacoes.isEmpty() ? null : violacoes.iterator().next().getMessage();
    }

    @Test
    @DisplayName("RS-21: link nulo ou vazio é aceito, porque o link é opcional")
    void isValid_deveAceitar_quandoNuloOuVazio() {
        assertThat(mensagem(null)).isNull();
        assertThat(mensagem("")).isNull();
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {
            "https://exemplo.org",
            "https://www.exemplo.org",
            "https://exemplo.org/contato",
            "https://exemplo.org:8443/inscricao",
            "https://exemplo.org/contato?email=a@b"})
    @DisplayName("RS-21: endereço completo com https:// e nome de servidor é aceito como veio (o @ depois da primeira / é aceito, LK-4)")
    void isValid_deveAceitar_quandoEnderecoCompletoComHttps(String link) {
        assertThat(mensagem(link)).isNull();
    }

    @Test
    @DisplayName("RS-21: endereço https:// com exatamente 255 caracteres é aceito")
    void isValid_deveAceitar_quandoTem255Caracteres() {
        assertThat(LINK_255).hasSize(255);

        assertThat(mensagem(LINK_255)).isNull();
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"http://exemplo.org", "http://meu site.org", "http://"})
    @DisplayName("RS-21: o que começa com http:// recebe só a mensagem de http, mesmo com outro defeito (LK-3)")
    void isValid_deveRecusarComAMensagemDeHttp_quandoComecaComHttp(String link) {
        assertThat(mensagem(link)).isEqualTo(MENSAGEM_HTTP);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {
            "exemplo.org",
            "www.exemplo.org",
            "//exemplo.org",
            "javascript:alert(1)",
            "data:text/html,x",
            "https://",
            "https://javascript:alert(1)",
            "https://www.gov.br@site-falso.example",
            "https://usuario@exemplo.org",
            "maria@exemplo.org",
            "https://meu site.org",
            "HTTPS://exemplo.org",
            "HTTP://exemplo.org"})
    @DisplayName("RS-21: o servidor não completa nem corrige: o que não é endereço completo com https:// recebe a mensagem de endereço inválido (LK-1, LK-2, LK-4)")
    void isValid_deveRecusarComAMensagemDeEnderecoInvalido_quandoNaoEEnderecoCompletoComHttps(String link) {
        assertThat(mensagem(link)).isEqualTo(MENSAGEM_INVALIDO);
    }

    @Test
    @DisplayName("RS-21: endereço https:// com 256 caracteres recebe a mensagem de endereço inválido")
    void isValid_deveRecusar_quandoTem256Caracteres() {
        assertThat(LINK_256).hasSize(256);

        assertThat(mensagem(LINK_256)).isEqualTo(MENSAGEM_INVALIDO);
    }
}
