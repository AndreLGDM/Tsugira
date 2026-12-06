package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.repository.TermoDaBusca;

/**
 * O dicionário da busca e a regra de SinonimosDaBusca.termos, sem banco (busca ampliada; classes.md, "Services";
 * UC-10, "O texto, passo a passo"; RF-15 / CA-16, CA-17; RS-16, RS-33; ADR-044). O texto chega já aparado e
 * conferido, como o service o entrega. As categorias são as seis da V2, montadas em memória.
 */
class SinonimosDaBuscaTest {

    private static final long DOCUMENTACAO = 1L;
    private static final long ORIENTACAO_JURIDICA = 2L;
    private static final long QUALIFICACAO = 3L;
    private static final long INCLUSAO_DIGITAL = 4L;
    private static final long EMPREENDEDORISMO = 5L;
    private static final long EMPREGO_E_RENDA = 6L;

    private static final List<Categoria> CATEGORIAS = List.of(
            categoria(DOCUMENTACAO, "Documentação e cidadania"), categoria(ORIENTACAO_JURIDICA, "Orientação jurídica"),
            categoria(QUALIFICACAO, "Qualificação profissional"), categoria(INCLUSAO_DIGITAL, "Inclusão digital"),
            categoria(EMPREENDEDORISMO, "Empreendedorismo"), categoria(EMPREGO_E_RENDA, "Emprego e renda"));

    /** Os rótulos de tela do público prioritário (RNF-10 / CA-6). */
    private static final Map<PublicoPrioritario, String> ROTULOS_DE_TELA = Map.of(
            PublicoPrioritario.GERAL, "Público geral",
            PublicoPrioritario.MULHERES, "Mulheres",
            PublicoPrioritario.PESSOAS_50_MAIS, "Pessoas com 50 anos ou mais",
            PublicoPrioritario.MIGRANTES, "Pessoas migrantes",
            PublicoPrioritario.DESEMPREGADOS, "Pessoas desempregadas",
            PublicoPrioritario.BAIXA_RENDA, "Pessoas de baixa renda",
            PublicoPrioritario.MORADORES_DE_PERIFERIA, "Pessoas moradoras de periferia");

    /** Pergunta C e item 20 dos cenários: termos pejorativos e de saúde, religião, etnia e orientação sexual. */
    private static final Set<String> PALAVRAS_RECUSADAS = Set.of("carente", "carentes", "pobre", "pobres", "saude", "medico",
            "medica", "hospital", "remedio", "doenca", "igreja", "religiao", "religioso", "religiosa", "evangelico", "catolico",
            "negro", "negra", "indigena", "quilombola", "lgbt", "gay", "lesbica", "homossexual");

    private final SinonimosDaBusca sinonimos = new SinonimosDaBusca();

    private static Categoria categoria(long id, String nome) {
        Categoria categoria = new Categoria();
        ReflectionTestUtils.setField(categoria, "id", id);
        ReflectionTestUtils.setField(categoria, "nome", nome);
        return categoria;
    }

    private List<TermoDaBusca> termos(String texto) {
        return sinonimos.termos(texto, CATEGORIAS);
    }

    private List<String> palavras(String texto) {
        return termos(texto).stream().map(TermoDaBusca::palavra).toList();
    }

    private TermoDaBusca unico(String texto) {
        List<TermoDaBusca> termos = termos(texto);
        assertThat(termos).as("termos de \"%s\"", texto).hasSize(1);
        return termos.get(0);
    }

    // ---------- leitura do arquivo do dicionário e da migração V2, como texto ----------

    private static String recurso(String caminho) {
        try (InputStream entrada = SinonimosDaBuscaTest.class.getClassLoader().getResourceAsStream(caminho)) {
            assertThat(entrada).as("recurso %s no classpath", caminho).isNotNull();
            return new String(entrada.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException erro) {
            throw new IllegalStateException(erro);
        }
    }

    /** As linhas que valem do dicionário: sem as vazias e sem os comentários. */
    private static List<String> linhasDoDicionario() {
        return recurso("busca/sinonimos.txt").lines().map(String::strip)
                .filter(linha -> !linha.isEmpty() && !linha.startsWith("#")).toList();
    }

    /** Os nomes das seis categorias que a migração V2 insere. */
    private static List<String> categoriasDaV2() {
        Matcher nome = Pattern.compile("'([^']+)'").matcher(recurso("db/migration/V2__inserir_categorias_iniciais.sql")
                .lines().filter(linha -> !linha.strip().startsWith("--")).collect(Collectors.joining("\n")));
        List<String> nomes = new ArrayList<>();
        while (nome.find()) {
            nomes.add(nome.group(1));
        }
        return nomes;
    }

    /** Linha "TIPO [chave] = termo, termo" partida em tipo, chave (vazia em LIGACAO) e termos. */
    private record Linha(String tipo, String chave, List<String> termos) {
    }

    private static Linha partir(String linha) {
        int igual = linha.indexOf('=');
        assertThat(igual).as("linha do dicionário sem '=' (fora do formato)").isPositive();
        String[] cabeca = linha.substring(0, igual).strip().split("\\s+");
        List<String> termos = Arrays.stream(linha.substring(igual + 1).split(",")).map(String::strip).toList();
        return new Linha(cabeca[0], cabeca.length > 1 ? cabeca[1] : "", termos);
    }

    // ---------- RF-15 / CA-16: começo e igualdade ----------

    static Stream<Arguments> palavrasDoDicionario() {
        Set<PublicoPrioritario> nenhum = Set.of();
        Set<Long> nenhuma = Set.of();
        return Stream.of(
                Arguments.of("mulher", Set.of(PublicoPrioritario.MULHERES), nenhuma),
                Arguments.of("Mulher", Set.of(PublicoPrioritario.MULHERES), nenhuma),
                Arguments.of("idosos", Set.of(PublicoPrioritario.PESSOAS_50_MAIS), nenhuma),
                Arguments.of("geral", Set.of(PublicoPrioritario.GERAL), nenhuma),
                // 3 letras: casa pelo começo ("periferia", "periférico")
                Arguments.of("per", Set.of(PublicoPrioritario.MORADORES_DE_PERIFERIA), nenhuma),
                // 2 letras: só por igualdade; "pe" não vira "periferia"
                Arguments.of("pe", nenhum, nenhuma),
                Arguments.of("mu", nenhum, nenhuma),
                Arguments.of("rg", nenhum, Set.of(DOCUMENTACAO)),
                Arguments.of("50", Set.of(PublicoPrioritario.PESSOAS_50_MAIS), nenhuma),
                // "empreendedorismo" não começa por "empreender": o sinônimo da categoria é que casa
                Arguments.of("empreender", nenhum, Set.of(EMPREENDEDORISMO)),
                Arguments.of("celular", nenhum, Set.of(INCLUSAO_DIGITAL)),
                Arguments.of("informática", nenhum, Set.of(INCLUSAO_DIGITAL)),
                // a mesma palavra em mais de uma linha soma públicos e categorias
                Arguments.of("cadunico", Set.of(PublicoPrioritario.BAIXA_RENDA), Set.of(DOCUMENTACAO)),
                Arguments.of("recolocação", Set.of(PublicoPrioritario.DESEMPREGADOS), Set.of(EMPREGO_E_RENDA)),
                // só a expressão "terceira idade" tem a palavra: a palavra sozinha não casa com expressão
                Arguments.of("terceira", nenhum, nenhuma),
                Arguments.of("oficina", nenhum, nenhuma));
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("palavrasDoDicionario")
    @DisplayName("RF-15 / CA-16: palavra de 3 letras ou mais casa pelo começo com sinônimo de uma palavra; de 1 ou 2, só por igualdade")
    void termos_deveCasarPeloComecoOuPorIgualdade(String texto, Set<PublicoPrioritario> publicos, Set<Long> categoriaIds) {
        TermoDaBusca termo = unico(texto);

        assertThat(termo.palavra()).isEqualTo(texto);
        assertThat(termo.publicos()).isEqualTo(publicos);
        assertThat(termo.categoriaIds()).isEqualTo(categoriaIds);
    }

    // ---------- RF-15 / CA-16: termos de baixa renda (Fase 6, itens 9 e 11 de cenarios/fase-6.md) ----------

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"baixa renda", "renda baixa", "sem renda", "pouca renda", "CadÚnico", "cad unico", "cadastro único",
            "Bolsa Família", "bolsa-familia", "BPC", "beneficio de prestacao continuada", "auxílio", "auxilios", "vulnerável",
            "vulneraveis", "vulnerabilidade", "vulnerabilidade social"})
    @DisplayName("RF-15 / CA-16: cada variação digitada de baixa renda e de benefício vale um termo que leva a BAIXA_RENDA")
    void termos_deveLevarABaixaRenda_quandoVariacaoDeBaixaRendaOuBeneficio(String texto) {
        List<TermoDaBusca> termos = termos(texto);

        assertThat(termos).as("\"%s\" deveria ser um termo só do dicionário", texto).extracting(TermoDaBusca::palavra)
                .containsExactly(texto);
        assertThat(termos.get(0).publicos()).as("públicos de \"%s\"", texto).contains(PublicoPrioritario.BAIXA_RENDA);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"pobre", "Pobre", "pobres", "carente", "Carente", "carentes"})
    @DisplayName("RF-15 / CA-16: \"pobre\" e \"carente\" não levam a público nem a categoria (pergunta C)")
    void termos_naoDeveLevarAPublicoNemCategoria_quandoTermoPejorativo(String texto) {
        TermoDaBusca termo = unico(texto);

        assertThat(termo.publicos()).isEmpty();
        assertThat(termo.categoriaIds()).isEmpty();
    }

    // ---------- RF-15 / CA-16, CA-17: expressões ----------

    @Test
    @DisplayName("RF-15 / CA-16, CA-17: a expressão do dicionário vale um termo, e a mais longa ganha")
    void termos_deveReconhecerAExpressaoMaisLonga() {
        TermoDaBusca rotulo = unico("pessoas com 50 anos ou mais");
        assertThat(rotulo.palavra()).isEqualTo("pessoas com 50 anos ou mais");
        assertThat(rotulo.publicos()).isEqualTo(Set.of(PublicoPrioritario.PESSOAS_50_MAIS));

        // "50 anos ou mais" ganha de "50 anos" e de "50"
        assertThat(unico("50 anos ou mais").palavra()).isEqualTo("50 anos ou mais");

        // as palavras como foram digitadas, unidas por um espaço
        TermoDaBusca maeSolo = unico("Mãe  Solo");
        assertThat(maeSolo.palavra()).isEqualTo("Mãe Solo");
        assertThat(maeSolo.publicos()).isEqualTo(Set.of(PublicoPrioritario.MULHERES));

        // a expressão é reconhecida antes de descartar as palavras de ligação ("sem", "e")
        TermoDaBusca semEmprego = unico("sem emprego");
        assertThat(semEmprego.palavra()).isEqualTo("sem emprego");
        assertThat(semEmprego.publicos()).isEqualTo(Set.of(PublicoPrioritario.DESEMPREGADOS));
        assertThat(semEmprego.categoriaIds()).isEmpty();
        assertThat(unico("corte e costura").categoriaIds()).isEqualTo(Set.of(QUALIFICACAO));
        assertThat(unico("Maria da Penha").categoriaIds()).isEqualTo(Set.of(ORIENTACAO_JURIDICA));

        // da esquerda para a direita, com o resto do texto seguindo as regras de sempre ("em" sai)
        List<TermoDaBusca> cursoTecnico = termos("curso técnico em Recife");
        assertThat(cursoTecnico).extracting(TermoDaBusca::palavra).containsExactly("curso técnico", "Recife");
        assertThat(cursoTecnico.get(0).categoriaIds()).isEqualTo(Set.of(QUALIFICACAO));
        assertThat(cursoTecnico.get(1).publicos()).isEmpty();
        assertThat(cursoTecnico.get(1).categoriaIds()).isEmpty();
    }

    // ---------- RF-15 / CA-17: descarte ----------

    static Stream<Arguments> textosComDescarte() {
        return Stream.of(
                Arguments.of("para", List.of("para")),
                Arguments.of("PE", List.of("PE")),
                Arguments.of("de para", List.of()),
                Arguments.of("..", List.of()),
                Arguments.of("Quero um curso gratuito de informática em Recife.", List.of("curso", "informática", "Recife")),
                Arguments.of("Recife PE", List.of("Recife")),
                Arguments.of("São Paulo SP", List.of("São", "Paulo")),
                // sigla só sai quando sobra termo que não é sigla
                Arguments.of("PE SP", List.of("PE", "SP")),
                Arguments.of("de PE", List.of("PE")),
                Arguments.of("oficina mulheres", List.of("oficina", "mulheres")));
    }

    @ParameterizedTest(name = "\"{0}\" -> {1}")
    @MethodSource("textosComDescarte")
    @DisplayName("RF-15 / CA-17: a única palavra do texto nunca é descartada, e só palavras de ligação não deixam termo")
    void termos_deveDescartarLigacaoESiglaSemDescartarAUnicaPalavra(String texto, List<String> esperadas) {
        assertThat(palavras(texto)).containsExactlyElementsOf(esperadas);
    }

    @Test
    @DisplayName("RS-16: no máximo 5 termos, os primeiros depois do descarte, sem erro")
    void termos_deveFicarComOsCincoPrimeiros() {
        assertThat(palavras("de curso informática básica aulas computador Recife Manaus"))
                .containsExactly("curso", "informática", "básica", "aulas", "computador");
    }

    // ---------- arquivo fora do formato (ADR-044) ----------

    static Stream<Arguments> dicionariosComErro() {
        return Stream.of(
                Arguments.of("linha sem '='", "busca/sinonimos-malformado.txt", 7, List.of("conteudosecretodalinha", "qualquer pessoa")),
                Arguments.of("código que não é PublicoPrioritario", "busca/sinonimos-codigo-invalido.txt", 5,
                        List.of("CODIGOSECRETOINEXISTENTE", "palavrasecretadalinha")),
                Arguments.of("termo vazio entre vírgulas", "busca/sinonimos-termo-vazio.txt", 4,
                        List.of("DESEMPREGADOS", "vaziosecretoum", "vaziosecretodois")),
                Arguments.of("LIGACAO com código", "busca/sinonimos-ligacao-com-codigo.txt", 5,
                        List.of("CODIGOLIGACAOSECRETO", "ligacaosecreta")),
                Arguments.of("PUBLICO sem código", "busca/sinonimos-publico-sem-codigo.txt", 3, List.of("publicosemcodigosecreto")),
                Arguments.of("CATEGORIA sem código", "busca/sinonimos-categoria-sem-codigo.txt", 6,
                        List.of("categoriasemcodigosecreta")),
                Arguments.of("tipo desconhecido", "busca/sinonimos-tipo-desconhecido.txt", 4,
                        List.of("TIPOSECRETOINEXISTENTE", "termodotiposecreto")),
                Arguments.of("termo de LIGACAO com mais de uma palavra", "busca/sinonimos-ligacao-expressao.txt", 8,
                        List.of("ligacaosecreta", "expressaosecreta")));
    }

    @Test
    @DisplayName("ADR-044: tabulação separa o tipo do código como o espaço comum")
    void construtor_deveAceitarTabulacaoEntreTipoECodigo() {
        SinonimosDaBusca comTabulacao = new SinonimosDaBusca("busca/sinonimos-tabulacao.txt");

        List<TermoDaBusca> termos = comTabulacao.termos("mulher informática", CATEGORIAS);

        assertThat(termos).extracting(TermoDaBusca::palavra).containsExactly("mulher", "informática");
        assertThat(termos.get(0).publicos()).isEqualTo(Set.of(PublicoPrioritario.MULHERES));
        assertThat(termos.get(1).categoriaIds()).isEqualTo(Set.of(INCLUSAO_DIGITAL));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("dicionariosComErro")
    @DisplayName("ADR-044: linha fora do formato impede o início, com o número da linha e sem o conteúdo")
    void construtor_deveRecusarDicionarioForaDoFormato(String caso, String recurso, int linha, List<String> conteudo) {
        Throwable erro = org.assertj.core.api.Assertions.catchThrowable(() -> new SinonimosDaBusca(recurso));

        assertThat(erro).isInstanceOf(IllegalStateException.class);
        assertThat(erro.getMessage()).containsPattern("\\b" + linha + "\\b");
        for (String trecho : conteudo) {
            assertThat(erro.getMessage()).doesNotContain(trecho);
        }
    }

    // ---------- o arquivo do dicionário (RF-15 / CA-16; RS-33) ----------

    @Test
    @DisplayName("RF-15 / CA-16: cada categoria da V2 tem a sua linha, e cada rótulo de público está na linha do seu código")
    void dicionario_deveTerCadaCategoriaDaV2ECadaRotuloDePublico() {
        List<String> categorias = categoriasDaV2();
        assertThat(categorias).as("categorias lidas da V2").hasSize(6);
        Set<String> chavesDasLinhas = linhasDoDicionario().stream().map(SinonimosDaBuscaTest::partir)
                .filter(linha -> linha.tipo().equals("CATEGORIA")).map(Linha::chave).collect(Collectors.toSet());
        for (String nome : categorias) {
            assertThat(chavesDasLinhas).as("linha CATEGORIA de \"%s\"", nome).contains(TextoNormalizado.chaveDeComparacao(nome));
        }

        Map<String, Set<String>> termosPorCodigo = new LinkedHashMap<>();
        linhasDoDicionario().stream().map(SinonimosDaBuscaTest::partir).filter(linha -> linha.tipo().equals("PUBLICO"))
                .forEach(linha -> termosPorCodigo.computeIfAbsent(linha.chave(), codigo -> new java.util.HashSet<>())
                        .addAll(linha.termos().stream().map(TextoNormalizado::chaveDeComparacao).toList()));
        ROTULOS_DE_TELA.forEach((codigo, rotulo) -> {
            assertThat(termosPorCodigo.get(codigo.name())).as("rótulo \"%s\" na linha PUBLICO %s", rotulo, codigo)
                    .contains(TextoNormalizado.chaveDeComparacao(rotulo));
            assertThat(unico(rotulo).publicos()).as("busca pelo rótulo \"%s\"", rotulo).contains(codigo);
        });
    }

    @Test
    @DisplayName("RS-33: o dicionário de sinônimos só leva a público ou a categoria que existe e não tem as palavras recusadas")
    void dicionario_deveLevarSoAoQueExisteSemPalavrasRecusadas() {
        Set<String> codigos = Arrays.stream(PublicoPrioritario.values()).map(Enum::name).collect(Collectors.toSet());
        Set<String> chavesDaV2 = categoriasDaV2().stream().map(TextoNormalizado::chaveDeComparacao).collect(Collectors.toSet());
        List<String> linhas = linhasDoDicionario();
        assertThat(linhas).isNotEmpty();

        for (String texto : linhas) {
            Linha linha = partir(texto);
            switch (linha.tipo()) {
                case "PUBLICO" -> assertThat(codigos).as("código da linha PUBLICO").contains(linha.chave());
                case "CATEGORIA" -> assertThat(chavesDaV2).as("chave da linha CATEGORIA").contains(linha.chave());
                case "LIGACAO" -> assertThat(linha.chave()).isEmpty();
                default -> throw new AssertionError("linha do dicionário de tipo desconhecido: " + linha.tipo());
            }
            for (String termo : linha.termos()) {
                assertThat(termo).as("termo vazio numa linha %s", linha.tipo()).isNotBlank();
                for (String palavra : termo.split("\\s+")) {
                    assertThat(PALAVRAS_RECUSADAS).as("palavra recusada no dicionário")
                            .doesNotContain(TextoNormalizado.chaveDeComparacao(palavra));
                }
            }
        }
    }
}
