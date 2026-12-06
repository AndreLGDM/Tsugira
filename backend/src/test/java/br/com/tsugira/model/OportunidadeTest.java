package br.com.tsugira.model;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.test.util.ReflectionTestUtils;

/** Oportunidade.cidadeForaDaLista, a regra única da marca da oportunidade (RS-57, IB-4; classes.md). */
class OportunidadeTest {

    @ParameterizedTest(name = "{0}, cidade {1}, código {2}: {3}")
    @CsvSource(delimiter = '|', nullValues = "nulo", value = {
            "PRESENCIAL|Recife|2611606|false",
            "PRESENCIAL|Recife 2|nulo|true",
            "ONLINE|Recife|2611606|false",
            "ONLINE|nulo|nulo|false",
            "HIBRIDA|Recif|nulo|true"})
    @DisplayName("RS-57: cidadeForaDaLista é verdadeiro só com cidade preenchida e código nulo")
    void cidadeForaDaLista_deveSerVerdadeiroSoComCidadeESemCodigo(Modalidade modalidade, String cidade, Integer codigoIbge,
            boolean foraDaLista) {
        Oportunidade oportunidade = new Oportunidade();
        oportunidade.setModalidade(modalidade);
        oportunidade.setCidade(cidade);
        oportunidade.setUf(Uf.PE);
        // o código vem do MunicipioService, nunca do pedido: entra por reflexão, sem supor setter
        ReflectionTestUtils.setField(oportunidade, "codigoIbge", codigoIbge);

        assertThat(oportunidade.cidadeForaDaLista()).isEqualTo(foraDaLista);
    }
}
