package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;

import br.com.tsugira.TesteDeIntegracao;

/**
 * A migração V6 executada contra o tsugira_test, como está no repositório (RNF-08; classes.md, "O que a descrição no
 * cartão acrescentou"): troca a descrição das quatro oportunidades de demonstração só onde o título e a descrição
 * antiga batem byte a byte, sem tocar em editada_em e com versao + 1 só nas linhas trocadas.
 */
class MigracaoV6Test extends TesteDeIntegracao {

    private static final String ARQUIVO = "V6__descricoes_da_demonstracao.sql";
    private static final String RECURSO = "db/migration/" + ARQUIVO;

    /** Título → descrição antiga, na ordem do DemoInicializador. */
    private static final Map<String, String> ANTIGAS = new LinkedHashMap<>();
    /** Título → descrição nova (aprovadas pelo usuário em 2026-12-08). */
    private static final Map<String, String> NOVAS = new LinkedHashMap<>();

    static {
        ANTIGAS.put("Informática básica para adultos",
                "Aulas de computador e internet, do zero, em turmas pequenas e com material emprestado.");
        ANTIGAS.put("Segurança na internet e golpes digitais",
                "Oficina para aprender a identificar golpes e proteger contas e senhas no celular.");
        ANTIGAS.put("Costura e geração de renda para mulheres",
                "Curso de corte e costura com orientação para vender o que se produz.");
        ANTIGAS.put("Orientação para primeiro emprego formal",
                "Encontro para montar currículo e se preparar para entrevistas de emprego.");
        NOVAS.put("Informática básica para adultos",
                "Curso de computador e internet, do zero, em turmas pequenas e com material emprestado.");
        NOVAS.put("Segurança na internet e golpes digitais",
                "Oficina para usar o celular com segurança, reconhecer golpes no WhatsApp e no PIX e proteger contas e senhas.");
        NOVAS.put("Costura e geração de renda para mulheres",
                "Curso de corte e costura para iniciantes, com orientação para vender o que produz e ganhar uma renda extra.");
        NOVAS.put("Orientação para primeiro emprego formal",
                "Encontro para montar o currículo, treinar para a entrevista e conseguir o primeiro trabalho com carteira assinada.");
    }

    private int sequencia;

    @AfterEach
    void limparOQueInseriu() {
        jdbc.update("DELETE FROM oportunidade");
        jdbc.update("DELETE FROM organizacao");
    }

    private long inserirOrganizacao(String nome) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, criado_em) "
                + "VALUES (NULL, ?, 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, 'APROVADA', NOW())", nome);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    /** A chave do título é única por linha, para o mesmo título poder se repetir na mesma organização. */
    private long inserirOportunidade(long organizacaoId, String titulo, String descricao, LocalDateTime editadaEm, long versao) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo, versao, editada_em) "
                + "SELECT ?, id, ?, ?, 'GERAL', 'PRESENCIAL', 'Recife', 'PE', 'Rua da Aurora, 100', '2027-01-10', 30, NULL, false, "
                + "'2027-01-15 14:00:00', '2026-10-02 09:00:00', ?, ?, ? FROM categoria WHERE nome = 'Inclusão digital'",
                organizacaoId, titulo, descricao, "v6teste" + (++sequencia), versao, editadaEm);
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    private void rodarAV6ComoEstaNoRepositorio() {
        assertThat(Path.of("src", "main", "resources", "db", "migration", ARQUIVO))
                .as("a migração %s deveria existir", ARQUIVO).exists();
        ResourceDatabasePopulator populador = new ResourceDatabasePopulator(new ClassPathResource(RECURSO));
        populador.setSqlScriptEncoding(StandardCharsets.UTF_8.name());
        populador.execute(jdbc.getDataSource());
    }

    private Map<String, Object> linha(long id) {
        return jdbc.queryForMap("SELECT descricao, editada_em, versao FROM oportunidade WHERE id = ?", id);
    }

    private static long versaoDe(Map<String, Object> linha) {
        return ((Number) linha.get("versao")).longValue();
    }

    @Test
    @DisplayName("RNF-08: a V6 troca a descrição antiga exata das quatro de demonstração, mantém editada_em e soma 1 à versao")
    void v6_deveTrocarSoADescricaoAntigaExata_mantendoEditadaEmESomandoVersao() {
        long organizacao = inserirOrganizacao("Associação Trilha Digital");
        LocalDateTime edicao = LocalDateTime.of(2026, 11, 2, 10, 0);
        Map<String, Long> trocadas = new LinkedHashMap<>();
        int i = 0;
        for (Map.Entry<String, String> antiga : ANTIGAS.entrySet()) {
            // duas sem edição (editada_em nula) e duas editadas, com versões diferentes
            LocalDateTime editadaEm = i % 2 == 0 ? null : edicao.plusDays(i);
            trocadas.put(antiga.getKey(), inserirOportunidade(organizacao, antiga.getKey(), antiga.getValue(), editadaEm, i + 2));
            i++;
        }
        Map<Long, Map<String, Object>> antes = new LinkedHashMap<>();
        trocadas.values().forEach(id -> antes.put(id, linha(id)));

        rodarAV6ComoEstaNoRepositorio();

        trocadas.forEach((titulo, id) -> {
            Map<String, Object> depois = linha(id);
            assertThat(depois.get("descricao")).as("descrição de \"%s\"", titulo).isEqualTo(NOVAS.get(titulo));
            assertThat(depois.get("editada_em")).as("editada_em de \"%s\"", titulo).isEqualTo(antes.get(id).get("editada_em"));
            assertThat(versaoDe(depois)).as("versao de \"%s\"", titulo).isEqualTo(versaoDe(antes.get(id)) + 1);
        });
    }

    @Test
    @DisplayName("RNF-08: a V6 não muda o texto diferente, o que difere só em acento ou maiúscula nem a descrição antiga com outro título")
    void v6_naoDeveMudarOQueNaoBateByteAByte() {
        long organizacao = inserirOrganizacao("Casa Mulheres em Rede");
        LocalDateTime edicao = LocalDateTime.of(2026, 11, 5, 8, 30);
        List<Long> intocadas = List.of(
                // mesmo título, descrição escrita pela organização
                inserirOportunidade(organizacao, "Informática básica para adultos",
                        "Turmas de informática para quem nunca usou o computador, com material emprestado.", null, 0),
                // só sem acento: o agrupamento da tabela (utf8mb4_0900_ai_ci) diria que é igual
                inserirOportunidade(organizacao, "Costura e geração de renda para mulheres",
                        "Curso de corte e costura com orientacao para vender o que se produz.", edicao, 3),
                // só a maiúscula muda
                inserirOportunidade(organizacao, "Segurança na internet e golpes digitais",
                        "OFICINA para aprender a identificar golpes e proteger contas e senhas no celular.", null, 1),
                // título só sem acento, descrição antiga exata
                inserirOportunidade(organizacao, "Orientacao para primeiro emprego formal",
                        ANTIGAS.get("Orientação para primeiro emprego formal"), edicao.plusDays(1), 2),
                // descrição antiga exata com outro título
                inserirOportunidade(organizacao, "Oficina de currículo",
                        ANTIGAS.get("Informática básica para adultos"), null, 0));
        Map<Long, Map<String, Object>> antes = new LinkedHashMap<>();
        intocadas.forEach(id -> antes.put(id, linha(id)));

        rodarAV6ComoEstaNoRepositorio();

        intocadas.forEach(id -> assertThat(linha(id)).as("oportunidade %d", id).isEqualTo(antes.get(id)));
    }

    @Test
    @DisplayName("RNF-08: rodar a V6 duas vezes não muda nada na segunda")
    void v6_naoDeveMudarNada_quandoRodaDeNovo() {
        long organizacao = inserirOrganizacao("Associação Trilha Digital");
        List<Long> ids = ANTIGAS.entrySet().stream()
                .map(antiga -> inserirOportunidade(organizacao, antiga.getKey(), antiga.getValue(), null, 0))
                .toList();
        long diferente = inserirOportunidade(organizacao, "Informática básica para adultos",
                "Turmas de informática para quem nunca usou o computador, com material emprestado.", null, 0);
        rodarAV6ComoEstaNoRepositorio();
        Map<Long, Map<String, Object>> depoisDaPrimeira = new LinkedHashMap<>();
        ids.forEach(id -> depoisDaPrimeira.put(id, linha(id)));
        depoisDaPrimeira.put(diferente, linha(diferente));

        rodarAV6ComoEstaNoRepositorio();

        depoisDaPrimeira.forEach((id, primeira) -> assertThat(linha(id)).as("oportunidade %d", id).isEqualTo(primeira));
        assertThat(ids).allSatisfy(id -> assertThat(versaoDe(linha(id))).isEqualTo(1));
    }
}
