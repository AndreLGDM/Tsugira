package br.com.tsugira.model;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.DisplayName;

/** Organizacao.normalizarCnpj, a regra única da forma gravada do CNPJ (RS-52, classes.md). */
class OrganizacaoTest {

    @ParameterizedTest(name = "\"{0}\" vira {1}")
    @CsvSource(delimiter = '|', value = {
            "11.222.333/0001-81|11222333000181",
            "' 11 222 333 0001 81 '|11222333000181",
            "12.abc.345/01de-35|12ABC34501DE35",
            "12ABC34501DE35|12ABC34501DE35"})
    @DisplayName("RS-52: a normalização tira a pontuação e passa a maiúsculas")
    void normalizarCnpj_deveTirarPontuacaoEPassarAMaiusculas(String enviado, String normalizado) {
        assertThat(Organizacao.normalizarCnpj(enviado)).isEqualTo(normalizado);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @NullSource
    @ValueSource(strings = {"", "   ", "\t"})
    @DisplayName("RS-52: nulo, vazio ou só de espaços é sem CNPJ, e vira nulo")
    void normalizarCnpj_deveDevolverNulo_quandoSemCnpj(String enviado) {
        assertThat(Organizacao.normalizarCnpj(enviado)).isNull();
    }
}
