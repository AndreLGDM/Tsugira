package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;

import java.time.Duration;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;

/**
 * A normalização e as duas chaves num lugar só (classes.md, "O que a fatia 4 acrescentou"; RS-16, ADR-038).
 * Os casos de normalizar e de chaveDeCategoria vieram de CategoriaServiceTest, onde eram de
 * CategoriaService.normalizarNome e CategoriaService.chaveDe, que saíram do contrato.
 */
class TextoNormalizadoTest {

    // ---------- normalizar: os três passos do RS-16 ----------

    static Stream<Arguments> nomesParaNormalizar() {
        Stream.Builder<Arguments> casos = Stream.builder();
        // passo 1: tabulação, quebras de linha e espaços do Unicode viram espaço comum
        String[] espacos = {"\t", "\n", "\u000B", "\u000C", "\r", "\u0085", " ", " ", " ", " ", " ",
                " ", " ", " ", " ", "　"};
        for (String espaco : espacos) {
            casos.add(Arguments.of(String.format("U+%04X entre as palavras", (int) espaco.charAt(0)),
                    "Inclusão" + espaco + "digital", "Inclusão digital"));
        }
        // passo 2: controle, formato e invisíveis da lista fechada saem, no começo, no meio de uma palavra e no fim
        String[] invisiveis = {"\u0000", "­", "͏", "؜", "ᅟ", "ᅠ", "឴", "᠋", "᠏",
                "​", "‍", "‎", "‮", "⁠", "⁦", "⠀", "ㅤ", "︀", "️", "﻿",
                "ﾠ", "󠄀"};
        for (String invisivel : invisiveis) {
            String codigo = String.format("U+%04X", invisivel.codePointAt(0));
            casos.add(Arguments.of(codigo + " no começo", invisivel + "Inclusão digital", "Inclusão digital"));
            casos.add(Arguments.of(codigo + " no meio de uma palavra", "Inclu" + invisivel + "são digital", "Inclusão digital"));
            casos.add(Arguments.of(codigo + " no fim", "Inclusão digital" + invisivel, "Inclusão digital"));
        }
        // passo 3, depois do 2: o invisível sai antes de os espaços serem reduzidos
        casos.add(Arguments.of("U+200B entre espaços", "  Educação​   financeira ", "Educação financeira"));
        // não troca letras, não tira acentos, não muda maiúsculas e não compõe (NFC)
        casos.add(Arguments.of("maiúsculas e acentos", "ÁGUA e Luz", "ÁGUA e Luz"));
        casos.add(Arguments.of("o cirílico continua", "Infоrmática", "Infоrmática"));
        casos.add(Arguments.of("acento decomposto continua", "Inclusão digital", "Inclusão digital"));
        return casos.build();
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesParaNormalizar")
    @DisplayName("RS-16: a normalização do nome da categoria troca espaços, remove caracteres invisíveis, apara e reduz")
    void normalizar_deveTrocarEspacosRemoverInvisiveisAparareReduzir(String caso, String nome, String esperado) {
        assertThat(TextoNormalizado.normalizar(nome)).isEqualTo(esperado);
    }

    static Stream<Arguments> textosHostis() {
        return Stream.of(
                Arguments.of("200 espaços", " ".repeat(200)),
                Arguments.of("199 espaços e uma letra no fim", " ".repeat(199) + "a"),
                Arguments.of("espaço e U+200B alternados", " \u200B".repeat(100)),
                Arguments.of("200 U+200B", "\u200B".repeat(200)),
                Arguments.of("200 U+00A0", "\u00A0".repeat(200)),
                Arguments.of("tabulação e U+202E alternados", "\t\u202E".repeat(100)),
                Arguments.of("100 pares de a e espaço", "a ".repeat(100)));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("textosHostis")
    @DisplayName("RS-16: a normalização do nome da categoria termina em tempo curto com 200 caracteres hostis")
    void normalizar_deveTerminarEmTempoCurto_com200CaracteresHostis(String caso, String texto) {
        assertThat(texto).hasSize(200);
        assertTimeoutPreemptively(Duration.ofSeconds(1), () -> TextoNormalizado.normalizar(texto));
    }

    // ---------- semInvisiveis: só o passo 2, para a descrição da oportunidade ----------

    static Stream<Arguments> descricoes() {
        return Stream.of(
                // RF-11 / CA-10: a quebra de linha entre parágrafos fica, e o U+202E no meio da palavra sai
                Arguments.of("quebra de linha e U+202E", "Primeiro parágrafo.\nSegundo pará\u202Egrafo.",
                        "Primeiro parágrafo.\nSegundo parágrafo."),
                Arguments.of("linha em branco entre parágrafos", "Inscrições abertas.\r\n\r\nTraga um documento.",
                        "Inscrições abertas.\r\n\r\nTraga um documento."),
                Arguments.of("tabulação e U+0085", "\tItem um\u0085Item dois", "\tItem um\u0085Item dois"),
                // os espaços do passo 1 não são trocados, e o passo 3 não roda: pontas e espaços seguidos ficam
                Arguments.of("espaços nas pontas e seguidos", "  Oficina   gratuita  ", "  Oficina   gratuita  "),
                Arguments.of("U+00A0 e U+3000 ficam", "Oficina\u00A0gratuita\u3000hoje", "Oficina\u00A0gratuita\u3000hoje"),
                Arguments.of("U+200B, U+200E e U+FEFF saem", "\uFEFFOfi\u200Bcina\u200E gratuita", "Oficina gratuita"),
                Arguments.of("U+0000 e U+00AD saem", "Ofi\u0000ci\u00ADna gratuita", "Oficina gratuita"),
                // da lista fechada: classificados como letra pelo Unicode, mas sem desenho
                Arguments.of("U+3164, U+115F e U+FFA0 saem", "\u3164Oficina\u115F gratuita\uFFA0", "Oficina gratuita"),
                Arguments.of("U+2800 e U+FE0F saem", "Oficina\u2800 gratuita\uFE0F", "Oficina gratuita"),
                Arguments.of("U+E0100 sai", "Oficina gratuita" + new String(Character.toChars(0xE0100)), "Oficina gratuita"),
                Arguments.of("acentos e maiúsculas não mudam", "ÁGUA e Luz", "ÁGUA e Luz"),
                Arguments.of("só invisíveis vira vazio", "\u200B\u200B\u202E\uFEFF\u3164", ""));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("descricoes")
    @DisplayName("RS-16: a descrição da oportunidade perde os caracteres invisíveis e mantém as quebras de linha")
    void semInvisiveis_deveTirarSoOsInvisiveis(String caso, String descricao, String esperado) {
        assertThat(TextoNormalizado.semInvisiveis(descricao)).isEqualTo(esperado);
    }

    @Test
    @DisplayName("RS-16: tirar os invisíveis da descrição termina em tempo curto com 2000 caracteres hostis")
    void semInvisiveis_deveTerminarEmTempoCurto_com2000CaracteresHostis() {
        String hostil = "\u200B \t\u202E".repeat(500);
        assertThat(hostil).hasSize(2000);

        assertTimeoutPreemptively(Duration.ofSeconds(1), () -> TextoNormalizado.semInvisiveis(hostil));
    }

    // ---------- chaveDeCategoria: só letras (RF-09 / CA-19) ----------

    @ParameterizedTest(name = "\"{0}\" tem a chave \"{1}\"")
    @CsvSource(delimiter = '|', textBlock = """
            Inclusão digital      | inclusaodigital
            InclusaoDigital       | inclusaodigital
            inclusao-digital      | inclusaodigital
            INCLUSÃO DIGITAL!     | inclusaodigital
            Inclusão.Digital      | inclusaodigital
            Inclusão digital 2    | inclusaodigital
            Inclusão Digital 2026 | inclusaodigital
            Inclusa\u0303o digital | inclusaodigital
            Educação              | educacao
            Educação financeira   | educacaofinanceira
            Orientação jurídica   | orientacaojuridica
            Дом                   | дом
            Inf\u043Ermática      | inf\u043Ermatica
            """)
    @DisplayName("RF-09 / CA-19: a chave do nome tira acentos, maiúsculas, dígitos, espaços e pontuação")
    void chaveDeCategoria_deveTirarAcentosMaiusculasDigitosEspacosEPontuacao(String nome, String chave) {
        // o acento decomposto (U+0303) sai como o composto; o "о" cirílico continua letra, diferente do latino (RR-24)
        assertThat(TextoNormalizado.chaveDeCategoria(nome)).isEqualTo(chave);
    }

    @Test
    @DisplayName("RF-09 / CA-19: a chave não depende do idioma padrão da máquina (Locale.ROOT)")
    void chaveDeCategoria_naoDeveDependerDoIdiomaPadrao() {
        Locale padrao = Locale.getDefault();
        try {
            // em turco, "I".toLowerCase() sem Locale.ROOT seria "ı", e a chave mudaria de máquina para máquina
            Locale.setDefault(Locale.forLanguageTag("tr-TR"));
            assertThat(TextoNormalizado.chaveDeCategoria("INCLUSÃO DIGITAL")).isEqualTo("inclusaodigital");
        } finally {
            Locale.setDefault(padrao);
        }
    }

    // ---------- chaveDeComparacao: letras e dígitos (RS-16, RS-35, RS-48; RF-11 / CA-13) ----------

    @ParameterizedTest(name = "\"{0}\": comparação \"{1}\", categoria \"{2}\"")
    @CsvSource(delimiter = '|', textBlock = """
            Turma 1                                        | turma1                                 | turma
            Turma 2                                        | turma2                                 | turma
            Inclusão Digital 2026                          | inclusaodigital2026                    | inclusaodigital
            Curso gratuito de informática básica — turma 2 | cursogratuitodeinformaticabasicaturma2 | cursogratuitodeinformaticabasicaturma
            Curso gratuito de informática básica!          | cursogratuitodeinformaticabasica       | cursogratuitodeinformaticabasica
            curso gratuito de informatica basica           | cursogratuitodeinformaticabasica       | cursogratuitodeinformaticabasica
            Coletivo Travessia                             | coletivotravessia                      | coletivotravessia
            COLETIVO TRAVÉSSIA                             | coletivotravessia                      | coletivotravessia
            Coletivo-Travessia                             | coletivotravessia                      | coletivotravessia
            Santa Bárbara d'Oeste                          | santabarbaradoeste                     | santabarbaradoeste
            Santa Bárbara d’Oeste                          | santabarbaradoeste                     | santabarbaradoeste
            Turma ²                                        | turma                                  | turma
            Turma ٢                                        | turma٢                                 | turma
            """)
    @DisplayName("RS-16: a chave de comparação mantém os dígitos, e a da categoria não")
    void chaveDeComparacao_deveManterOsDigitos_eAChaveDaCategoriaNao(String texto, String comparacao, String categoria) {
        // só os dígitos decimais (Nd) ficam: o "²" (No) sai, e o algarismo arábico-índico "٢" (Nd) fica
        assertThat(TextoNormalizado.chaveDeComparacao(texto)).isEqualTo(comparacao);
        assertThat(TextoNormalizado.chaveDeCategoria(texto)).isEqualTo(categoria);
    }

    @Test
    @DisplayName("RS-16: a chave de comparação não depende do idioma padrão da máquina (Locale.ROOT)")
    void chaveDeComparacao_naoDeveDependerDoIdiomaPadrao() {
        Locale padrao = Locale.getDefault();
        try {
            Locale.setDefault(Locale.forLanguageTag("tr-TR"));
            assertThat(TextoNormalizado.chaveDeComparacao("DEFENSORIA PÚBLICA DE PIAUÍ 1")).isEqualTo("defensoriapublicadepiaui1");
        } finally {
            Locale.setDefault(padrao);
        }
    }

    @ParameterizedTest(name = "{0}")
    @CsvSource(delimiter = '|', textBlock = """
            espaço no fim          | 'Coletivo Travessia '
            espaços seguidos       | 'Coletivo   Travessia'
            U+00A0                 | 'Coletivo\u00A0Travessia'
            U+200B                 | 'Coletivo\u200B Travessia'
            U+202E no começo       | '\u202EColetivo Travessia'
            U+FEFF no meio         | 'Cole\uFEFFtivo Travessia'
            """)
    @DisplayName("RS-16: as chaves aceitam o texto bruto: espaços e invisíveis não mudam a chave do texto normalizado")
    void chaves_devemSerAsMesmas_doTextoBrutoEDoNormalizado(String caso, String bruto) {
        assertThat(TextoNormalizado.chaveDeComparacao(bruto)).isEqualTo("coletivotravessia");
        assertThat(TextoNormalizado.chaveDeComparacao(bruto)).isEqualTo(TextoNormalizado.chaveDeComparacao(TextoNormalizado.normalizar(bruto)));
        assertThat(TextoNormalizado.chaveDeCategoria(bruto)).isEqualTo("coletivotravessia");
    }

    // ---------- palavras: o passo 3 do RS-16, na busca ampliada (RF-15 / CA-14; classes.md) ----------

    static Stream<Arguments> textosParaSeparar() {
        return Stream.of(
                Arguments.of("espaços e ponto final", "Quero um curso gratuito de informática em Recife.",
                        List.of("Quero", "um", "curso", "gratuito", "de", "informática", "em", "Recife")),
                Arguments.of("os nove sinais", "a,b.c;d:e!f?g\"h(i)j",
                        List.of("a", "b", "c", "d", "e", "f", "g", "h", "i", "j")),
                Arguments.of("hífen, barra, apóstrofos, % e _ ficam na palavra", "Embu-Guaçu d'Oeste d’Ávila S/A 100% ficha_de a\\i",
                        List.of("Embu-Guaçu", "d'Oeste", "d’Ávila", "S/A", "100%", "ficha_de", "a\\i")),
                Arguments.of("tabulação, quebra de linha, U+00A0 e espaços seguidos separam", "  Recife\tPE\nOlinda\u00A0BA   ,  SP ",
                        List.of("Recife", "PE", "Olinda", "BA", "SP")),
                Arguments.of("maiúsculas e acentos ficam como foram digitados", "INFORMÁTICA Básica",
                        List.of("INFORMÁTICA", "Básica")),
                Arguments.of("aspas simples e comandos ficam dentro da palavra", "' OR '1'='1",
                        List.of("'", "OR", "'1'='1")));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("textosParaSeparar")
    @DisplayName("RF-15 / CA-14: palavras separa por espaço e pelos nove sinais e mantém hífen, barra, apóstrofo, % e _ dentro da palavra, como foram digitados")
    void palavras_deveSepararPorEspacoEPelosNoveSinais(String caso, String texto, List<String> esperadas) {
        assertThat(TextoNormalizado.palavras(texto)).containsExactlyElementsOf(esperadas);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"..", " , ; ", "()!?\"", ":", ""})
    @DisplayName("RF-15 / CA-14: texto só com separadores não tem palavra")
    void palavras_deveSerVazia_quandoSoSeparadores(String texto) {
        assertThat(TextoNormalizado.palavras(texto)).isEmpty();
    }
}
