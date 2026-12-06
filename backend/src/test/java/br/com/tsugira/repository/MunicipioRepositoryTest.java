package br.com.tsugira.repository;

import static br.com.tsugira.service.MunicipiosDeTeste.chaveDaAplicacao;
import static br.com.tsugira.service.MunicipiosDeTeste.normalizadoPelaAplicacao;
import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Municipio;
import br.com.tsugira.model.Uf;
import br.com.tsugira.service.MunicipioService;

/**
 * A lista de municípios do IBGE no MySQL real, schema tsugira_test, depois do Flyway (RS-57, ADR-045, er.md): a
 * tabela, a igualdade com os arquivos do frontend e a reconciliação da V5_2 sobre linhas preparadas.
 * O Maven roda os testes na pasta backend/: os arquivos do frontend são lidos a partir da raiz do repositório.
 */
class MunicipioRepositoryTest extends TesteDeIntegracao {

    /** O total registrado no ADR-045 (2026-12-06), escrito como número fixo. */
    private static final int TOTAL_DO_ADR_045 = 5571;

    /** O código do IBGE de cada UF, tabela fixa do teste (página de UFs do IBGE), e não da lista. */
    private static final Map<Uf, String> PREFIXO_DA_UF = Map.ofEntries(
            Map.entry(Uf.RO, "11"), Map.entry(Uf.AC, "12"), Map.entry(Uf.AM, "13"), Map.entry(Uf.RR, "14"),
            Map.entry(Uf.PA, "15"), Map.entry(Uf.AP, "16"), Map.entry(Uf.TO, "17"), Map.entry(Uf.MA, "21"),
            Map.entry(Uf.PI, "22"), Map.entry(Uf.CE, "23"), Map.entry(Uf.RN, "24"), Map.entry(Uf.PB, "25"),
            Map.entry(Uf.PE, "26"), Map.entry(Uf.AL, "27"), Map.entry(Uf.SE, "28"), Map.entry(Uf.BA, "29"),
            Map.entry(Uf.MG, "31"), Map.entry(Uf.ES, "32"), Map.entry(Uf.RJ, "33"), Map.entry(Uf.SP, "35"),
            Map.entry(Uf.PR, "41"), Map.entry(Uf.SC, "42"), Map.entry(Uf.RS, "43"), Map.entry(Uf.MS, "50"),
            Map.entry(Uf.MT, "51"), Map.entry(Uf.GO, "52"), Map.entry(Uf.DF, "53"));

    private static final Path PASTA_DOS_ARQUIVOS = Path.of("..", "frontend", "public", "municipios");
    private static final String RECONCILIACAO = "db/migration/V5_2__reconciliacao_da_cidade.sql";

    @Autowired
    private MunicipioRepository municipioRepository;

    @Autowired
    private MunicipioService municipioService;

    // ---------- a tabela (V5) ----------

    @Test
    @DisplayName("RS-57: a tabela de municípios tem as 27 UFs, o total do ADR-045 e códigos de 7 dígitos com o prefixo da UF")
    void tabela_deveTerAs27UfsOTotalECodigosComOPrefixoDaUf() {
        List<Municipio> todos = municipioRepository.findAll();

        assertThat(todos).hasSize(TOTAL_DO_ADR_045);
        assertThat(todos.stream().map(Municipio::getUf).collect(Collectors.toSet())).isEqualTo(EnumSet.allOf(Uf.class));
        assertThat(PREFIXO_DA_UF).hasSize(27);
        for (Municipio municipio : todos) {
            assertThat(String.valueOf(municipio.getCodigo()))
                    .as("%s (%s)", municipio.getNome(), municipio.getUf())
                    .hasSize(7)
                    .startsWith(PREFIXO_DA_UF.get(municipio.getUf()));
        }
        assertThat(municipioRepository.findByUf(Uf.DF)).extracting(Municipio::getNome).contains("Brasília");
        assertThat(municipioRepository.findByUf(Uf.PE)).extracting(Municipio::getNome).contains("Recife");
    }

    @Test
    @DisplayName("RS-57, RS-18: findByUf lê só os municípios da UF pedida")
    void findByUf_deveTrazerSoAUfPedida() {
        List<Municipio> dePernambuco = municipioRepository.findByUf(Uf.PE);

        assertThat(dePernambuco).isNotEmpty().allSatisfy(municipio -> assertThat(municipio.getUf()).isEqualTo(Uf.PE));
        assertThat(dePernambuco).extracting(Municipio::getNome).contains("Recife", "Olinda").doesNotContain("Salvador");
        assertThat(dePernambuco).filteredOn(municipio -> municipio.getNome().equals("Recife"))
                .extracting(Municipio::getCodigo).containsExactly(2611606);
        assertThat(municipioRepository.findByUf(Uf.SP)).filteredOn(municipio -> municipio.getNome().equals("Bom Jesus")).isEmpty();
        assertThat(Stream.of(Uf.PB, Uf.PI, Uf.RN, Uf.RS, Uf.SC)
                .map(uf -> municipioRepository.findByUf(uf).stream().anyMatch(m -> m.getNome().equals("Bom Jesus"))))
                .containsOnly(true);
    }

    @Test
    @DisplayName("RS-57, ADR-045: municipio, codigo_ibge e as chaves estrangeiras têm a estrutura do er.md, e oportunidade.cidade aceita nulo")
    void estrutura_deveSerADoEr() {
        Map<String, Object> codigo = coluna("municipio", "codigo");
        assertThat(codigo.get("DATA_TYPE")).isEqualTo("int");
        assertThat(codigo.get("IS_NULLABLE")).isEqualTo("NO");
        assertThat(codigo.get("COLUMN_KEY")).isEqualTo("PRI");
        assertThat(codigo.get("EXTRA").toString()).doesNotContain("auto_increment");
        assertThat(coluna("municipio", "uf").get("COLUMN_TYPE")).isEqualTo("char(2)");
        assertThat(coluna("municipio", "nome").get("COLUMN_TYPE")).isEqualTo("varchar(80)");
        assertThat(coluna("municipio", "nome").get("IS_NULLABLE")).isEqualTo("NO");
        for (String tabela : List.of("organizacao", "oportunidade")) {
            Map<String, Object> codigoIbge = coluna(tabela, "codigo_ibge");
            assertThat(codigoIbge.get("DATA_TYPE")).as(tabela).isEqualTo("int");
            assertThat(codigoIbge.get("IS_NULLABLE")).as(tabela).isEqualTo("YES");
            assertThat(jdbc.queryForObject("SELECT REFERENCED_TABLE_NAME FROM information_schema.KEY_COLUMN_USAGE "
                    + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ?",
                    String.class, tabela, "fk_" + tabela + "_municipio")).isEqualTo("municipio");
        }
        assertThat(coluna("oportunidade", "cidade").get("IS_NULLABLE")).isEqualTo("YES");
        assertThat(coluna("organizacao", "cidade").get("IS_NULLABLE")).isEqualTo("NO");
        // sem índice único em (uf, nome): a unicidade que importa é a da chave, conferida no teste abaixo
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() "
                + "AND TABLE_NAME = 'municipio' AND NON_UNIQUE = 0 AND INDEX_NAME <> 'PRIMARY'", Long.class)).isZero();
    }

    private Map<String, Object> coluna(String tabela, String nome) {
        return jdbc.queryForMap("SELECT DATA_TYPE, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY, EXTRA FROM information_schema.COLUMNS "
                + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?", tabela, nome);
    }

    @Test
    @DisplayName("RS-57: nenhuma chave de comparação se repete dentro da UF, e todo nome da lista resolve para o próprio código")
    void lista_deveTerChavesUnicasPorUfENomesQueResolvemParaOProprioCodigo() {
        List<Municipio> todos = municipioRepository.findAll();

        Map<Uf, List<Municipio>> porUf = todos.stream().collect(Collectors.groupingBy(Municipio::getUf));
        porUf.forEach((uf, municipios) -> {
            Map<String, List<String>> porChave = municipios.stream()
                    .collect(Collectors.groupingBy(m -> chaveDaAplicacao(m.getNome()),
                            Collectors.mapping(Municipio::getNome, Collectors.toList())));
            assertThat(porChave.values()).as("chaves repetidas em %s", uf).allSatisfy(nomes -> assertThat(nomes).hasSize(1));
        });
        for (Municipio municipio : todos) {
            String descricao = municipio.getNome() + " (" + municipio.getUf() + ")";
            assertThat(municipio.getNome()).as(descricao)
                    .isEqualTo(normalizadoPelaAplicacao(municipio.getNome()))
                    .doesNotContain("’");
            assertThat(municipioService.resolver(municipio.getUf(), municipio.getNome()).getCodigo())
                    .as(descricao).isEqualTo(municipio.getCodigo());
        }
    }

    // ---------- a cópia do frontend (IB-3) ----------

    @Test
    @DisplayName("RS-57: os 27 arquivos de municípios do frontend são iguais à tabela")
    void arquivosDoFrontend_devemSerIguaisATabela() throws IOException {
        Set<String> esperados = Arrays.stream(Uf.values()).map(uf -> uf + ".json").collect(Collectors.toSet());
        try (Stream<Path> arquivos = Files.list(PASTA_DOS_ARQUIVOS)) {
            assertThat(arquivos.map(arquivo -> arquivo.getFileName().toString()).collect(Collectors.toSet()))
                    .as("exatamente os 27 arquivos {UF}.json em %s", PASTA_DOS_ARQUIVOS)
                    .isEqualTo(esperados);
        }

        for (Uf uf : Uf.values()) {
            String texto = Files.readString(PASTA_DOS_ARQUIVOS.resolve(uf + ".json"), StandardCharsets.UTF_8);
            List<?> lista = JSON.readValue(texto, List.class);
            Map<Integer, String> doArquivo = new HashMap<>();
            for (Object item : lista) {
                assertThat(item).as("%s.json: cada item é um objeto { codigo, nome }", uf).isInstanceOf(Map.class);
                Map<?, ?> objeto = (Map<?, ?>) item;
                assertThat(objeto.keySet().stream().map(String::valueOf).toList()).as("%s.json", uf)
                        .containsExactlyInAnyOrder("codigo", "nome");
                assertThat(objeto.get("codigo")).as("%s.json", uf).isInstanceOf(Integer.class);
                assertThat(objeto.get("nome")).as("%s.json", uf).isInstanceOf(String.class);
                doArquivo.put((Integer) objeto.get("codigo"), (String) objeto.get("nome"));
            }
            Map<Integer, String> daTabela = municipioRepository.findByUf(uf).stream()
                    .collect(Collectors.toMap(Municipio::getCodigo, Municipio::getNome));

            assertThat(lista).as("%s.json sem código repetido", uf).hasSize(doArquivo.size());
            assertThat(doArquivo).as("%s.json igual à tabela, caractere a caractere", uf).isEqualTo(daTabela);
        }
    }

    // ---------- a reconciliação dos dados antigos (V5_2, IB-9) ----------

    private long inserirOrganizacaoAntiga(String nome, String cidade, String uf, LocalDateTime editadoEm, long versao) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, criado_em, versao, editado_em) "
                + "VALUES (NULL, ?, 'Oficinas gratuitas de leitura e escrita.', ?, ?, NULL, 'APROVADA', '2026-10-01 09:00:00', ?, ?)",
                nome, cidade, uf, versao, editadoEm);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    private long inserirOportunidadeAntiga(long organizacaoId, String titulo, String cidade, String uf, LocalDateTime editadaEm,
            long versao) {
        LocalDate prazo = LocalDate.of(2027, 1, 10);
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo, versao, editada_em) "
                + "SELECT ?, id, ?, 'Aulas gratuitas para quem está começando, em grupos pequenos.', 'GERAL', 'PRESENCIAL', ?, ?, "
                + "'Rua da Aurora, 100', ?, 30, NULL, false, ?, '2026-10-02 09:00:00', ?, ?, ? FROM categoria "
                + "WHERE nome = 'Inclusão digital'",
                organizacaoId, titulo, cidade, uf, prazo, prazo.plusDays(5).atTime(14, 0),
                titulo.toLowerCase().replaceAll("[^a-z]", ""), versao, editadaEm);
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    private void rodarAReconciliacaoComoEstaNoRepositorio() {
        ResourceDatabasePopulator populador = new ResourceDatabasePopulator(new ClassPathResource(RECONCILIACAO));
        populador.setSqlScriptEncoding(StandardCharsets.UTF_8.name());
        populador.execute(jdbc.getDataSource());
    }

    private Map<String, Object> linha(String tabela, long id) {
        return jdbc.queryForMap("SELECT * FROM " + tabela + " WHERE id = ?", id);
    }

    @Test
    @DisplayName("RS-57: a reconciliação preenche código e grafia só do que casa, e não toca editadoEm, editadaEm, versao nem o histórico de decisões")
    void reconciliacao_devePreencherSoOQueCasaSemTocarDatasVersaoNemHistorico() {
        LocalDateTime edicao = LocalDateTime.of(2026, 11, 2, 10, 0);
        long recife = inserirOrganizacaoAntiga("Coletivo Travessia", "recife", "PE", edicao, 3);
        long saoPaulo = inserirOrganizacaoAntiga("Associação Nova Aurora", "São  Paulo", "SP", edicao.plusDays(1), 4);
        long recife2 = inserirOrganizacaoAntiga("Rede Ponte Aberta", "Recife 2", "PE", null, 0);
        long salvadorEmPe = inserirOrganizacaoAntiga("Grupo Girassol", "Salvador", "PE", edicao.plusDays(2), 1);
        long recifeMaiusculo = inserirOportunidadeAntiga(recife, "Oficina de currículo", "RECIFE", "PE", edicao.plusDays(3), 5);
        long bomJesus = inserirOportunidadeAntiga(recife, "Mutirão de documentos", "Bom Jesus", "PI", null, 2);
        long admin = gravarUsuario("Ana Admin", "ana.admin@exemplo.com", "Adm1n#Ficticia", "ADMIN");
        jdbc.update("INSERT INTO decisao_organizacao (organizacao_id, decisao, motivo, observacao, autor_id, decidido_em, nome, "
                + "descricao, cidade, uf, link) VALUES (?, 'APROVADA', NULL, 'Telefone conferido com a coordenadora.', ?, "
                + "'2026-11-01 15:00:00', 'Coletivo Travessia', 'Oficinas gratuitas de leitura e escrita.', 'recife', 'PE', NULL)",
                recife, admin);
        Map<Long, Map<String, Object>> organizacoesAntes = Map.of(recife, linha("organizacao", recife),
                saoPaulo, linha("organizacao", saoPaulo), recife2, linha("organizacao", recife2),
                salvadorEmPe, linha("organizacao", salvadorEmPe));
        Map<Long, Map<String, Object>> oportunidadesAntes = Map.of(recifeMaiusculo, linha("oportunidade", recifeMaiusculo),
                bomJesus, linha("oportunidade", bomJesus));
        List<Map<String, Object>> decisoesAntes = jdbc.queryForList("SELECT * FROM decisao_organizacao ORDER BY id");

        rodarAReconciliacaoComoEstaNoRepositorio();

        assertThat(linha("organizacao", recife)).containsEntry("cidade", "Recife").containsEntry("codigo_ibge", 2611606);
        assertThat(linha("oportunidade", recifeMaiusculo)).containsEntry("cidade", "Recife").containsEntry("codigo_ibge", 2611606);
        assertThat(linha("oportunidade", bomJesus)).containsEntry("cidade", "Bom Jesus");
        assertThat(String.valueOf(linha("oportunidade", bomJesus).get("codigo_ibge"))).startsWith("22");
        assertThat(linha("organizacao", saoPaulo)).containsEntry("cidade", "São  Paulo").containsEntry("codigo_ibge", null);
        assertThat(linha("organizacao", recife2)).containsEntry("cidade", "Recife 2").containsEntry("codigo_ibge", null);
        assertThat(linha("organizacao", salvadorEmPe)).containsEntry("cidade", "Salvador").containsEntry("codigo_ibge", null);
        organizacoesAntes.forEach((id, antes) -> {
            Map<String, Object> depois = linha("organizacao", id);
            assertThat(depois.get("editado_em")).as("editado_em da organização %d", id).isEqualTo(antes.get("editado_em"));
            assertThat(depois.get("versao")).as("versao da organização %d", id).isEqualTo(antes.get("versao"));
        });
        oportunidadesAntes.forEach((id, antes) -> {
            Map<String, Object> depois = linha("oportunidade", id);
            assertThat(depois.get("editada_em")).as("editada_em da oportunidade %d", id).isEqualTo(antes.get("editada_em"));
            assertThat(depois.get("versao")).as("versao da oportunidade %d", id).isEqualTo(antes.get("versao"));
        });
        assertThat(jdbc.queryForList("SELECT * FROM decisao_organizacao ORDER BY id")).isEqualTo(decisoesAntes);
        assertThat(jdbc.queryForObject("SELECT cidade FROM decisao_organizacao WHERE organizacao_id = ?", String.class, recife))
                .isEqualTo("recife");

        // rodada de novo, nada muda
        List<Map<String, Object>> organizacoesDepois = jdbc.queryForList("SELECT * FROM organizacao ORDER BY id");
        List<Map<String, Object>> oportunidadesDepois = jdbc.queryForList("SELECT * FROM oportunidade ORDER BY id");

        rodarAReconciliacaoComoEstaNoRepositorio();

        assertThat(jdbc.queryForList("SELECT * FROM organizacao ORDER BY id")).isEqualTo(organizacoesDepois);
        assertThat(jdbc.queryForList("SELECT * FROM oportunidade ORDER BY id")).isEqualTo(oportunidadesDepois);
        assertThat(jdbc.queryForList("SELECT * FROM decisao_organizacao ORDER BY id")).isEqualTo(decisoesAntes);
    }
}
