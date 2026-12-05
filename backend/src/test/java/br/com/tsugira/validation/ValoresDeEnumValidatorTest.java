package br.com.tsugira.validation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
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
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;

import br.com.tsugira.dto.AprovacaoRequest;
import br.com.tsugira.model.ConferenciaAprovacao;

/**
 * O ValoresDeEnumValidator, segundo validador da anotação @ValorDeEnum, para coleção de textos,
 * sem Spring (classes.md, ValoresDeEnumValidator; UC-26; RF-08 / CA-13, CA-15; RS-16).
 */
class ValoresDeEnumValidatorTest {

    private static final String MENSAGEM_FORA_DA_LISTA = "Escolha uma das opções da lista.";
    private static final String MENSAGEM_SEM_CONFERENCIA = "Marque pelo menos um item conferido.";
    private static final List<String> OS_CINCO_VALORES = List.of(
            "SITE_OU_REDE_SOCIAL", "CONTATO", "DESCRICAO_COMPATIVEL", "NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO",
            "CNPJ_CONFERIDO");

    /** Só a anotação, sem o @NotEmpty: mostra o que o validador sozinho aceita. */
    private record ComConferencias(@ValorDeEnum(ConferenciaAprovacao.class) Set<String> conferencias) {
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

    private static Set<String> conjunto(String... valores) {
        return new HashSet<>(Arrays.asList(valores));
    }

    private static Set<ConstraintViolation<AprovacaoRequest>> violacoesDasConferencias(Set<String> conferencias) {
        return validator.validateProperty(
                new AprovacaoRequest(conferencias, "Telefone e e-mail conferidos com a coordenadora.", 0L), "conferencias");
    }

    @Test
    @DisplayName("RF-08 / CA-13: coleção nula ou vazia é válida: quem a recusa é o @NotEmpty")
    void isValid_deveAceitarColecaoNulaOuVazia_eONotEmptyRecusaComUmaMensagemSo() {
        assertThat(validator.validate(new ComConferencias(null))).isEmpty();
        assertThat(validator.validate(new ComConferencias(Set.of()))).isEmpty();

        // no AprovacaoRequest, as duas regras nunca falham juntas: uma mensagem por caso
        assertThat(violacoesDasConferencias(null)).extracting(ConstraintViolation::getMessage)
                .containsExactly(MENSAGEM_SEM_CONFERENCIA);
        assertThat(violacoesDasConferencias(Set.of())).extracting(ConstraintViolation::getMessage)
                .containsExactly(MENSAGEM_SEM_CONFERENCIA);
    }

    static Stream<Set<String>> conjuntosRecusados() {
        return Stream.of(
                conjunto("CNPJ"),
                conjunto("CONTATO", "CNPJ"),
                conjunto("TELEFONE"),
                conjunto((String) null),
                conjunto("CONTATO", null),
                conjunto("contato"),
                conjunto(""));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("conjuntosRecusados")
    @DisplayName("RF-08 / CA-15: valor fora da enumeração ou item nulo é recusado, mesmo junto de um válido")
    void isValid_deveRecusar_quandoAlgumItemForaDaEnumeracaoOuNulo(Set<String> conferencias) {
        Set<ConstraintViolation<ComConferencias>> soAAnotacao = validator.validate(new ComConferencias(conferencias));
        Set<ConstraintViolation<AprovacaoRequest>> noDto = violacoesDasConferencias(conferencias);

        assertThat(soAAnotacao).extracting(ConstraintViolation::getMessage).containsExactly(MENSAGEM_FORA_DA_LISTA);
        assertThat(noDto).extracting(ConstraintViolation::getMessage).containsExactly(MENSAGEM_FORA_DA_LISTA);
        // a chave do erro é o nome do campo, sem índice (conferencias, não conferencias[])
        assertThat(noDto).extracting(violacao -> violacao.getPropertyPath().toString()).containsExactly("conferencias");
    }

    @Test
    @DisplayName("RF-08 / CA-15: todos os valores da enumeração são aceitos")
    void isValid_deveAceitarTodosOsValoresDaEnumeracao() {
        assertThat(Arrays.stream(ConferenciaAprovacao.values()).map(Enum::name)).containsExactlyElementsOf(OS_CINCO_VALORES);

        assertThat(validator.validate(new ComConferencias(new HashSet<>(OS_CINCO_VALORES)))).isEmpty();
        assertThat(violacoesDasConferencias(new HashSet<>(OS_CINCO_VALORES))).isEmpty();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"SITE_OU_REDE_SOCIAL", "CONTATO", "DESCRICAO_COMPATIVEL", "NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO"})
    @DisplayName("RF-08 / CA-15: cada valor da enumeração, sozinho, é aceito")
    void isValid_deveAceitarCadaValorSozinho(String valor) {
        assertThat(validator.validate(new ComConferencias(conjunto(valor)))).isEmpty();
    }
}
