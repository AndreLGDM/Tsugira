package br.com.tsugira.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Collections;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Oportunidade.cidadeForaDaLista, a regra única da marca da oportunidade (RS-57, IB-4), e
 * Oportunidade.resumoDaDescricao, a regra única do resumo do cartão (RF-15 / CA-22, RF-12 / CA-8; classes.md).
 */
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

    // ---------- resumoDaDescricao (RF-15 / CA-22, RF-12 / CA-8) ----------

    /** "…", U+2026: um caractere só. */
    private static final String RETICENCIAS = String.valueOf((char) 0x2026);

    /** A palavra repetida, separada por um espaço. */
    private static String repetida(String palavra, int vezes) {
        return String.join(" ", Collections.nCopies(vezes, palavra));
    }

    private static String resumoDe(String descricao) {
        Oportunidade oportunidade = new Oportunidade();
        oportunidade.setDescricao(descricao);
        return oportunidade.resumoDaDescricao();
    }

    static Stream<Arguments> descricoesEResumos() {
        String de140 = repetida("abcdefghi", 14) + ".";
        String doze = repetida("abcdefghi", 12);
        String treze = repetida("abcdefghi", 13);
        return Stream.of(
                Arguments.of("descrição curta, inteira e sem reticências",
                        "Aulas de computador para iniciantes.", "Aulas de computador para iniciantes."),
                Arguments.of("espaços repetidos e quebras de linha viram um espaço só",
                        "Aulas  de\ncomputador\n\npara   iniciantes.", "Aulas de computador para iniciantes."),
                Arguments.of("tabulações e espaços nas pontas saem",
                        " \t\nAulas\tde\r\ncomputador \t para iniciantes.\n ", "Aulas de computador para iniciantes."),
                Arguments.of("exatamente 140 caracteres, inteira e sem reticências", de140, de140),
                Arguments.of("o tamanho conta depois de juntar os espaços: 140 caracteres juntos ficam inteiros",
                        "\n  " + de140.replace(" ", "  ") + "  \n", de140),
                Arguments.of("199 caracteres: corte no fim da palavra e reticências, 140 caracteres",
                        repetida("abcdefghi", 20), repetida("abcdefghi", 14) + RETICENCIAS),
                Arguments.of("a vírgula do fim sai antes das reticências: 139 caracteres",
                        repetida("abcdefgh,", 20), repetida("abcdefgh,", 13) + " abcdefgh" + RETICENCIAS),
                Arguments.of("espaços e sinais , ; : . ! ? - que sobram no fim saem todos",
                        doze + " , ; : . ! ? - " + "x".repeat(30), doze + RETICENCIAS),
                Arguments.of("a palavra que passa do limite fica de fora; o corte é no fim da última inteira",
                        treze + " abc " + "x".repeat(30), treze + " abc" + RETICENCIAS),
                Arguments.of("200 letras sem espaço: corte duro em 139 e reticências, 140 caracteres",
                        "a".repeat(200), "a".repeat(139) + RETICENCIAS),
                Arguments.of("RS-16: espaços Unicode (U+00A0, U+3000, U+2028, U+0085), sozinhos, em sequência e nas pontas, viram um espaço só",
                        NBSP + IDEOGRAFICO + "Aulas" + NBSP + "de" + IDEOGRAFICO + SEPARADOR_DE_LINHA + "computador"
                                + PROXIMA_LINHA + "para" + NBSP + NBSP + " " + PROXIMA_LINHA + "iniciantes." + SEPARADOR_DE_LINHA + NBSP,
                        "Aulas de computador para iniciantes."),
                // 197 caracteres; o índice 139 cai no meio da 16ª palavra, então o corte duro partiria a palavra
                Arguments.of("RS-16: 197 caracteres separados por U+00A0: corte no fim da palavra, como com espaço comum",
                        repetida("abcdefgh", 22).replace(" ", NBSP), repetida("abcdefgh", 15) + RETICENCIAS),
                Arguments.of("palavra que termina no 140º caractere (índice 139) não cabe em 139 e fica de fora",
                        treze + " abcdefghij " + "x".repeat(30), treze + RETICENCIAS));
    }

    // espaços que o RS-16 trata como espaço (TextoNormalizado.ehEspaco) e o \s do Java não cobre
    private static final String NBSP = String.valueOf((char) 0x00A0);
    private static final String IDEOGRAFICO = String.valueOf((char) 0x3000);
    private static final String SEPARADOR_DE_LINHA = String.valueOf((char) 0x2028);
    private static final String PROXIMA_LINHA = String.valueOf((char) 0x0085);

    @ParameterizedTest(name = "{0}")
    @MethodSource("descricoesEResumos")
    @DisplayName("RF-15 / CA-22, RF-12 / CA-8: resumoDaDescricao junta os espaços e corta em até 140 caracteres no fim da palavra")
    void resumoDaDescricao_deveSeguirARegraDoCartao(String caso, String descricao, String resumoEsperado) {
        String resumo = resumoDe(descricao);

        assertThat(resumo).isEqualTo(resumoEsperado);
        assertThat(resumo.length()).isLessThanOrEqualTo(140);
    }

    @Test
    @DisplayName("RF-15 / CA-22: o corte duro não parte um emoji (par substituto) que cai no limite")
    void resumoDaDescricao_naoDevePartirEmoji_quandoOCorteCaiNoMeioDele() {
        // 138 letras e o emoji: o par ocupa as posições 138 e 139, e o 139º caractere seria só a metade dele
        String descricao = "a".repeat(138) + Character.toString(0x1F600) + "a".repeat(60);

        String resumo = resumoDe(descricao);

        assertThat(resumo).isEqualTo("a".repeat(138) + RETICENCIAS);
    }
}
