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

/** O CnpjValidoValidator sozinho, sem Spring, pela anotação @CnpjValido (RS-52, RS-16, ADR-039, SG-10). */
class CnpjValidoValidatorTest {

    private static final String MENSAGEM = "CNPJ inválido. Confira os números e as letras ou deixe o campo em branco.";

    private record ComCnpj(@CnpjValido String cnpj) {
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

    private static Set<ConstraintViolation<ComCnpj>> validar(String cnpj) {
        return validator.validate(new ComCnpj(cnpj));
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"11222333000181", "11.222.333/0001-81", "12ABC34501DE35", "12.abc.345/01de-35",
            "11222333000262", " 11 . 222 . 333 / 0001 - 81 "})
    @DisplayName("RS-52: o dígito verificador aceita o CNPJ numérico e o alfanumérico e recusa o errado")
    void isValid_deveAceitarCnpjComDigitoCerto(String cnpj) {
        assertThat(validar(cnpj)).isEmpty();
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"11222333000182", "11222333000191", "12ABC34501DE36", "12ABC34501DE3A", "1122233300018",
            "112223330001811", "11111111111111", "00000000000000", "11222333000@81", "1122233300Ç181", "abc"})
    @DisplayName("RS-52: dígito errado, outro tamanho, letra nos dígitos, posições iguais e caractere fora de 0-9 e A-Z são recusados")
    void isValid_deveRecusarCnpjInvalido(String cnpj) {
        assertThat(validar(cnpj)).extracting(ConstraintViolation::getMessage).containsExactly(MENSAGEM);
    }

    @Test
    @DisplayName("RS-52, RS-16: sem CNPJ passa: nulo, vazio e só de espaços")
    void isValid_deveAceitarSemCnpj() {
        assertThat(validar(null)).isEmpty();
        assertThat(validar("")).isEmpty();
        assertThat(validar("     ")).isEmpty();
    }

    @Test
    @DisplayName("RS-52, RS-16 (SG-10): o valor bruto com 30 caracteres é aceito, e com 31 é recusado antes de normalizar")
    void isValid_deveConferirOTetoBrutoDe30() {
        String comEspacos30 = "11.222.333/0001-81" + " ".repeat(12);
        String comEspacos31 = comEspacos30 + " ";

        assertThat(comEspacos30).hasSize(30);
        assertThat(validar(comEspacos30)).isEmpty();
        assertThat(validar(comEspacos31)).extracting(ConstraintViolation::getMessage).containsExactly(MENSAGEM);
    }
}
