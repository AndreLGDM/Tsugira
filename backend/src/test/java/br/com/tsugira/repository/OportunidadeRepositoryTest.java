package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.PublicoPrioritario;

/**
 * Consultas de oportunidade no MySQL real, schema tsugira_test (UC-10, UC-15 a UC-18, UC-30; ADR-014, ADR-038, ADR-044).
 * Os dados entram por SQL, com as colunas da V3 (e a versao da V3_1, que nasce 0); a entidade é lida só pela consulta
 * testada, salvo na trava otimista, que grava pela entidade.
 */
class OportunidadeRepositoryTest extends TesteDeIntegracao {

    private static final LocalDate HOJE = LocalDate.of(2026, 12, 1);
    private static final PageRequest PAGINA = PageRequest.of(0, 20);
    // a ordem que o service monta para "Minhas oportunidades" (UC-16)
    private static final PageRequest PAGINA_DA_ORGANIZACAO = PageRequest.of(0, 20,
            Sort.by(Sort.Order.desc("criadaEm"), Sort.Order.desc("id")));

    @Autowired
    private OportunidadeRepository oportunidadeRepository;

    private long inserirCategoria(String nome, String chave) {
        jdbc.update("INSERT INTO categoria (nome, chave) VALUES (?, ?)", nome, chave);
        return jdbc.queryForObject("SELECT id FROM categoria WHERE nome = ?", Long.class, nome);
    }

    private long inserirUsuario(String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Pessoa Fictícia', ?, ?, '1990-05-10', ?, true, NOW())", email, "x".repeat(60), perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    private long inserirOrganizacao(String email, String nome, String status) {
        long usuario = inserirUsuario(email, "ORGANIZACAO");
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, ?, 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, ?, NULL, NOW())",
                usuario, nome, status);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    private long categoriaPadrao() {
        return jdbc.queryForObject("SELECT MIN(id) FROM categoria", Long.class);
    }

    /** Uma oportunidade com as colunas obrigatórias da V3; o que importa a cada teste vem nos parâmetros. */
    private long inserirOportunidade(long organizacaoId, long categoriaId, String titulo, String chave, String cidade,
            String publico, LocalDate prazo, boolean removida, LocalDateTime criadaEm) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "VALUES (?, ?, ?, 'Oficina gratuita para montar o primeiro currículo.', ?, 'PRESENCIAL', ?, 'PE', "
                + "'Rua da Aurora, 100', ?, 20, NULL, ?, '2027-03-01 09:00:00', ?, ?)",
                organizacaoId, categoriaId, titulo, publico, cidade, prazo, removida, criadaEm, chave);
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    private long inserirOportunidade(long organizacaoId, String titulo, String cidade, LocalDate prazo, boolean removida) {
        return inserirOportunidade(organizacaoId, categoriaPadrao(), titulo, chaveDe(titulo), cidade, "MULHERES", prazo, removida,
                LocalDateTime.of(2026, 11, 20, 9, 0));
    }

    /** A chave como a V3 a espera, para títulos sem acento do teste: só letras e dígitos, em minúsculas. */
    private static String chaveDe(String titulo) {
        return titulo.toLowerCase().replaceAll("[^a-z0-9]", "");
    }

    private void inserirRemocao(long oportunidadeId, long autorId, String perfil, String motivo) {
        jdbc.update("INSERT INTO decisao_oportunidade (oportunidade_id, acao, autor_id, autor_perfil, decidido_em, titulo, motivo) "
                + "SELECT id, 'REMOVIDA', ?, ?, '2026-11-30 10:00:00', titulo, ? FROM oportunidade WHERE id = ?",
                autorId, perfil, motivo, oportunidadeId);
    }

    private static List<Object> ids(List<Oportunidade> oportunidades) {
        return oportunidades.stream().map(oportunidade -> ReflectionTestUtils.getField(oportunidade, "id")).toList();
    }

    // ---------- existsByCategoriaId (UC-30) ----------

    @ParameterizedTest(name = "oportunidade removida: {0}")
    @ValueSource(booleans = {false, true})
    @DisplayName("RF-09 / CA-7: a categoria está em uso com qualquer oportunidade vinculada, mesmo removida (ADR-014)")
    void existsByCategoriaId_deveSerVerdadeiro_comOportunidadeVinculada(boolean removida) {
        long categoria = inserirCategoria("Educação financeira", "educacaofinanceira");
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        inserirOportunidade(organizacao, categoria, "Oficina de curriculo", "oficinadecurriculo", "Recife", "MULHERES",
                LocalDate.of(2027, 3, 1), removida, LocalDateTime.of(2026, 11, 20, 9, 0));

        assertThat(oportunidadeRepository.existsByCategoriaId(categoria)).isTrue();
    }

    @Test
    @DisplayName("RF-09 / CA-6: a categoria sem oportunidades não está em uso, mesmo com oportunidade em outra categoria")
    void existsByCategoriaId_deveSerFalso_semOportunidadeVinculada() {
        long semUso = inserirCategoria("Educação financeira", "educacaofinanceira");
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        inserirOportunidade(organizacao, inserirCategoria("Finanças pessoais", "financaspessoais"), "Oficina de curriculo",
                "oficinadecurriculo", "Recife", "MULHERES", LocalDate.of(2027, 3, 1), false, LocalDateTime.of(2026, 11, 20, 9, 0));

        assertThat(oportunidadeRepository.existsByCategoriaId(semUso)).isFalse();
    }

    // ---------- chave do título: índice único e consulta (UC-15, UC-17) ----------

    @Test
    @DisplayName("RS-16: o banco recusa a segunda oportunidade não removida com título de mesma chave na mesma organização (RF-11 / CA-13)")
    void indiceUnico_deveRecusarSegundaOportunidadeDisponivelDeMesmaChave() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        inserirOportunidade(organizacao, "Curso de informatica basica", "Recife", HOJE.plusDays(30), false);

        DataIntegrityViolationException erro = assertThrows(DataIntegrityViolationException.class,
                () -> inserirOportunidade(organizacao, "CURSO DE INFORMATICA BASICA!", "Recife", HOJE.plusDays(30), false));

        assertThat(erro.getMessage()).contains("uk_oportunidade_organizacao_chave_ativa");
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM oportunidade", Long.class)).isEqualTo(1L);
    }

    @Test
    @DisplayName("RS-16: a removida e a de outra organização não contam para o título, e remover libera o título (RF-11 / CA-13, RF-14)")
    void indiceUnico_devePermitirMesmaChave_quandoRemovidaOuOutraOrganizacao() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long outra = inserirOrganizacao("joana@exemplo.com", "Associação Nova Aurora", "APROVADA");
        long primeira = inserirOportunidade(organizacao, "Curso de informatica basica", "Recife", HOJE.plusDays(30), false);
        inserirOportunidade(organizacao, "Curso de informatica basica", "Recife", HOJE.plusDays(30), true);
        inserirOportunidade(outra, "Curso de informatica basica", "Recife", HOJE.plusDays(30), false);

        jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", primeira);
        inserirOportunidade(organizacao, "Curso de informatica basica", "Recife", HOJE.plusDays(30), false);

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM oportunidade", Long.class)).isEqualTo(4L);
    }

    @Test
    @DisplayName("RF-11 / CA-13: a consulta da chave encontra só a oportunidade não removida da própria organização")
    void findByOrganizacaoIdAndChaveTituloAndRemovidaFalse_deveIgnorarRemovidaEOutraOrganizacao() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long outra = inserirOrganizacao("joana@exemplo.com", "Associação Nova Aurora", "APROVADA");
        inserirOportunidade(organizacao, "Curso de informatica basica", "Recife", HOJE.plusDays(30), true);
        inserirOportunidade(outra, "Oficina de curriculo", "Recife", HOJE.plusDays(30), false);
        long disponivel = inserirOportunidade(organizacao, "Curso de informatica basica", "Recife", HOJE.plusDays(30), false);

        assertThat(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(organizacao, "cursodeinformaticabasica"))
                .hasValueSatisfying(oportunidade -> assertThat(ReflectionTestUtils.getField(oportunidade, "id")).isEqualTo(disponivel));
        assertThat(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(organizacao, "oficinadecurriculo")).isEmpty();
        assertThat(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(outra, "cursodeinformaticabasica")).isEmpty();
    }

    // ---------- listarDaOrganizacao (UC-16) ----------

    @Test
    @DisplayName("RS-50: a lista da organização traz as removidas pelo ADMIN e deixa fora as removidas por ela mesma (RF-12 / CA-3)")
    void listarDaOrganizacao_deveIncluirRemovidaPeloAdminEExcluirRemovidaPelaDona() {
        long admin = inserirUsuario("admin@exemplo.com", "ADMIN");
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "PENDENTE");
        long responsavel = jdbc.queryForObject("SELECT usuario_id FROM organizacao WHERE id = ?", Long.class, organizacao);
        long outra = inserirOrganizacao("joana@exemplo.com", "Associação Nova Aurora", "APROVADA");
        // não exige organização APROVADA nem prazo: a encerrada também aparece
        long disponivel = inserirOportunidade(organizacao, "Oficina de curriculo", "Recife", HOJE.minusDays(5), false);
        long removidaPeloAdmin = inserirOportunidade(organizacao, "Mutirao de documentos", "Recife", HOJE.plusDays(5), true);
        inserirRemocao(removidaPeloAdmin, admin, "ADMIN", "Oferece atendimento de saúde, o que o edital não permite");
        long removidaPelaDona = inserirOportunidade(organizacao, "Curso de informatica", "Recife", HOJE.plusDays(5), true);
        inserirRemocao(removidaPelaDona, responsavel, "ORGANIZACAO", null);
        inserirOportunidade(organizacao, "Removida sem registro", "Recife", HOJE.plusDays(5), true);
        inserirOportunidade(outra, "Oficina de outra organizacao", "Recife", HOJE.plusDays(5), false);

        Page<Oportunidade> pagina = oportunidadeRepository.listarDaOrganizacao(organizacao, PAGINA_DA_ORGANIZACAO);

        assertThat(ids(pagina.getContent())).containsExactlyInAnyOrder(disponivel, removidaPeloAdmin);
        assertThat(pagina.getTotalElements()).isEqualTo(2);
    }

    @Test
    @DisplayName("RF-12 / CA-5: a lista da organização vem da criada mais recente para a mais antiga, com o id como desempate")
    void listarDaOrganizacao_deveOrdenarPorCriadaEmEIdDecrescentes() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long categoria = categoriaPadrao();
        long antiga = inserirOportunidade(organizacao, categoria, "Oficina antiga", "oficinaantiga", "Recife", "GERAL",
                HOJE.plusDays(90), false, LocalDateTime.of(2026, 10, 1, 9, 0));
        long recente = inserirOportunidade(organizacao, categoria, "Oficina recente", "oficinarecente", "Recife", "GERAL",
                HOJE.plusDays(1), false, LocalDateTime.of(2026, 11, 30, 9, 0));
        long mesmaHoraPrimeira = inserirOportunidade(organizacao, categoria, "Oficina A", "oficinaa", "Recife", "GERAL",
                HOJE.plusDays(10), false, LocalDateTime.of(2026, 11, 15, 9, 0));
        long mesmaHoraSegunda = inserirOportunidade(organizacao, categoria, "Oficina B", "oficinab", "Recife", "GERAL",
                HOJE.plusDays(10), false, LocalDateTime.of(2026, 11, 15, 9, 0));

        Page<Oportunidade> pagina = oportunidadeRepository.listarDaOrganizacao(organizacao, PAGINA_DA_ORGANIZACAO);

        assertThat(ids(pagina.getContent())).containsExactly(recente, mesmaHoraSegunda, mesmaHoraPrimeira, antiga);
    }

    // ---------- buscarDisponiveisAbertas (UC-10; busca ampliada: RF-15 / CA-1, CA-4, CA-14; RS-14, RS-18, RS-26) ----------

    private static final String TITULO_NEUTRO = "Encontro aberto";
    private static final String DESCRICAO_NEUTRA = "Atividade em grupo.";
    private static final String CIDADE_NEUTRA = "Olinda";
    private static final String ORGANIZACAO_NEUTRA = "Coletivo Travessia";

    private int sequencia;
    private Long organizacaoNeutra;

    private long neutra() {
        if (organizacaoNeutra == null) {
            organizacaoNeutra = inserirOrganizacao("neutra@exemplo.com", ORGANIZACAO_NEUTRA, "APROVADA");
        }
        return organizacaoNeutra;
    }

    /** Oportunidade com os campos da busca escolhidos; local, UF, link e início ficam fixos. A chave do título é única. */
    private long inserirParaBusca(long organizacaoId, long categoriaId, String titulo, String descricao, String cidade,
            String publico, LocalDate prazo, boolean removida) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "VALUES (?, ?, ?, ?, ?, 'PRESENCIAL', ?, 'PE', 'Rua da Aurora, 100', ?, 20, NULL, ?, '2027-03-01 09:00:00', "
                + "'2026-11-20 09:00:00', ?)",
                organizacaoId, categoriaId, titulo, descricao, publico, cidade, prazo, removida, "busca" + (++sequencia));
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    /** Oportunidade aberta com o valor numa das cinco colunas de texto e os outros campos neutros. */
    private long comValorNaColuna(String coluna, String valor, LocalDate prazo) {
        return switch (coluna) {
            case "titulo" -> inserirParaBusca(neutra(), categoriaPadrao(), valor, DESCRICAO_NEUTRA, CIDADE_NEUTRA, "GERAL", prazo, false);
            case "descricao" -> inserirParaBusca(neutra(), categoriaPadrao(), TITULO_NEUTRO, valor, CIDADE_NEUTRA, "GERAL", prazo, false);
            case "cidade" -> inserirParaBusca(neutra(), categoriaPadrao(), TITULO_NEUTRO, DESCRICAO_NEUTRA, valor, "GERAL", prazo, false);
            case "categoria" -> inserirParaBusca(neutra(), inserirCategoria(valor, "categoriadabusca" + (++sequencia)), TITULO_NEUTRO,
                    DESCRICAO_NEUTRA, CIDADE_NEUTRA, "GERAL", prazo, false);
            case "organizacao" -> inserirParaBusca(inserirOrganizacao("organizacao" + (++sequencia) + "@exemplo.com", valor, "APROVADA"),
                    categoriaPadrao(), TITULO_NEUTRO, DESCRICAO_NEUTRA, CIDADE_NEUTRA, "GERAL", prazo, false);
            default -> throw new IllegalArgumentException(coluna);
        };
    }

    private static TermoDaBusca termo(String palavra) {
        return new TermoDaBusca(palavra, Set.of(), Set.of());
    }

    private List<Object> buscar(List<TermoDaBusca> termos) {
        return ids(oportunidadeRepository.buscarDisponiveisAbertas(null, null, termos, HOJE, PAGINA).getContent());
    }

    private List<Object> buscar(TermoDaBusca... termos) {
        return buscar(List.of(termos));
    }

    @Test
    @DisplayName("RS-14, RF-15 / CA-1: a busca traz só as disponíveis e abertas, em ordem de prazo e id")
    void buscarDisponiveisAbertas_deveTrazerSoDisponiveisAbertasPorPrazo() {
        long aprovada = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long pendente = inserirOrganizacao("joana@exemplo.com", "Associação Nova Aurora", "PENDENTE");
        long depois = inserirOportunidade(aprovada, "Oficina depois", "Recife", HOJE.plusDays(10), false);
        long hoje = inserirOportunidade(aprovada, "Oficina hoje", "Recife", HOJE, false);
        long hojeTambem = inserirOportunidade(aprovada, "Oficina hoje tambem", "Olinda", HOJE, false);
        inserirOportunidade(aprovada, "Oficina encerrada", "Recife", HOJE.minusDays(1), false);
        inserirOportunidade(aprovada, "Oficina removida", "Recife", HOJE.plusDays(3), true);
        inserirOportunidade(pendente, "Oficina de pendente", "Recife", HOJE.plusDays(3), false);

        Page<Oportunidade> pagina = oportunidadeRepository.buscarDisponiveisAbertas(null, null, List.of(), HOJE, PAGINA);

        assertThat(ids(pagina.getContent())).containsExactly(hoje, hojeTambem, depois);
        assertThat(pagina.getTotalElements()).isEqualTo(3);
    }

    @Test
    @DisplayName("RF-15 / CA-4: categoria e público filtram por igualdade e se combinam por E com os termos")
    void buscarDisponiveisAbertas_deveAplicarCategoriaEPublicoComOsTermos() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long educacao = inserirCategoria("Educação financeira", "educacaofinanceira");
        long certa = inserirParaBusca(organizacao, educacao, "Oficina certa", DESCRICAO_NEUTRA, "São Paulo", "MULHERES",
                HOJE.plusDays(5), false);
        inserirParaBusca(organizacao, categoriaPadrao(), "Oficina de outra categoria", DESCRICAO_NEUTRA, "São Paulo", "MULHERES",
                HOJE.plusDays(5), false);
        inserirParaBusca(organizacao, educacao, "Oficina de outro publico", DESCRICAO_NEUTRA, "São Paulo", "GERAL", HOJE.plusDays(5),
                false);

        assertThat(ids(oportunidadeRepository.buscarDisponiveisAbertas(educacao, PublicoPrioritario.MULHERES, List.of(), HOJE, PAGINA)
                .getContent())).containsExactly(certa);
        assertThat(ids(oportunidadeRepository.buscarDisponiveisAbertas(educacao, PublicoPrioritario.MULHERES,
                List.of(termo("oficina"), termo("paulo")), HOJE, PAGINA).getContent())).containsExactly(certa);
        assertThat(oportunidadeRepository.buscarDisponiveisAbertas(educacao, PublicoPrioritario.MULHERES, List.of(termo("manaus")),
                HOJE, PAGINA).getContent()).isEmpty();
    }

    @ParameterizedTest(name = "coluna {0}")
    @MethodSource("colunasDeTexto")
    @DisplayName("RF-15 / CA-14: a palavra casa no começo do campo, depois de um espaço e depois de uma quebra de linha, em cada uma das cinco colunas")
    void buscarDisponiveisAbertas_deveCasarNoComecoDoCampoDepoisDeEspacoEDeQuebraDeLinha(String coluna) {
        long noComeco = comValorNaColuna(coluna, "Rodas de conversa", HOJE.plusDays(1));
        long depoisDeEspaco = comValorNaColuna(coluna, "Grupo rodas abertas", HOJE.plusDays(2));
        long depoisDeQuebra = comValorNaColuna(coluna, "Grupo\nrodas abertas", HOJE.plusDays(3));
        comValorNaColuna(coluna, "Grupo Ferrodaria", HOJE.plusDays(4));

        assertThat(buscar(termo("roda"))).containsExactly(noComeco, depoisDeEspaco, depoisDeQuebra);
        // o agrupamento da coluna: sem diferenciar maiúsculas nem acentos
        assertThat(buscar(termo("RÔDAS"))).containsExactly(noComeco, depoisDeEspaco, depoisDeQuebra);
    }

    static Stream<String> colunasDeTexto() {
        return Stream.of("titulo", "descricao", "cidade", "categoria", "organizacao");
    }

    @Test
    @DisplayName("RF-15 / CA-14: cada termo tem de casar, e a lista de termos vazia não filtra")
    void buscarDisponiveisAbertas_deveExigirCadaTermo_eNaoFiltrarSemTermos() {
        long recife = inserirParaBusca(neutra(), categoriaPadrao(), "Oficina de costura", DESCRICAO_NEUTRA, "Recife", "GERAL",
                HOJE.plusDays(1), false);
        long olinda = inserirParaBusca(neutra(), categoriaPadrao(), "Oficina de leitura", DESCRICAO_NEUTRA, "Olinda", "MULHERES",
                HOJE.plusDays(2), false);
        long outra = inserirParaBusca(neutra(), categoriaPadrao(), TITULO_NEUTRO, DESCRICAO_NEUTRA, "Recife", "GERAL",
                HOJE.plusDays(3), false);

        assertThat(buscar(termo("oficina"), termo("recife"))).containsExactly(recife);
        assertThat(buscar(termo("oficina"))).containsExactly(recife, olinda);
        assertThat(buscar(termo("oficina"), termo("manaus"))).isEmpty();
        assertThat(buscar()).containsExactly(recife, olinda, outra);
        // o termo casa também pelo público ou pela categoria que o dicionário liga a ele, e continua E com os outros
        assertThat(buscar(termo("oficina"), new TermoDaBusca("mulher", Set.of(PublicoPrioritario.MULHERES), Set.of())))
                .containsExactly(olinda);
    }

    @ParameterizedTest(name = "palavra {0}")
    @ValueSource(strings = {"%%", "_urso", "curs_", "cu%so", "' OR '1'='1", "'; DROP TABLE oportunidade; --", "\"", "\\"})
    @DisplayName("RS-18: cada palavra da busca pública trata aspas, %, _ e barra invertida como texto, em qualquer posição")
    void buscarDisponiveisAbertas_deveTratarCadaPalavraComoTexto_emQualquerPosicao(String perigosa) {
        long curso = inserirParaBusca(neutra(), categoriaPadrao(), "Curso gratuito de informática básica", DESCRICAO_NEUTRA,
                CIDADE_NEUTRA, "GERAL", HOJE.plusDays(5), false);

        for (int posicao = 0; posicao < 5; posicao++) {
            List<TermoDaBusca> termos = new ArrayList<>(Collections.nCopies(5, termo("curso")));
            termos.set(posicao, termo(perigosa));
            assertThat(buscar(termos)).as("%s na posição %d", perigosa, posicao + 1).isEmpty();
        }

        assertThat(buscar(termo("curso"))).containsExactly(curso);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM oportunidade", Long.class)).isEqualTo(1L);
    }

    @ParameterizedTest(name = "coluna {0}")
    @MethodSource("colunasDeTexto")
    @DisplayName("RS-18: %, _, aspas e barra invertida da palavra são procurados como texto em cada coluna")
    void buscarDisponiveisAbertas_deveProcurarCaracteresEspeciaisComoTexto_emCadaColuna(String coluna) {
        long cem = comValorNaColuna(coluna, "100% gratuito", HOJE.plusDays(1));
        comValorNaColuna(coluna, "1000 vagas", HOJE.plusDays(2));
        long sublinhado = comValorNaColuna(coluna, "ficha_de_inscricao", HOJE.plusDays(3));
        comValorNaColuna(coluna, "ficha de inscrição", HOJE.plusDays(4));
        long apostrofo = comValorNaColuna(coluna, "Santa Bárbara d'Oeste", HOJE.plusDays(5));
        long barra = comValorNaColuna(coluna, "Grupo \\barra invertida", HOJE.plusDays(6));

        assertThat(buscar(termo("100%"))).containsExactly(cem);
        assertThat(buscar(termo("ficha_de"))).containsExactly(sublinhado);
        assertThat(buscar(termo("d'o"))).containsExactly(apostrofo);
        assertThat(buscar(termo("\\"))).containsExactly(barra);
    }

    @ParameterizedTest(name = "coluna {0}")
    @MethodSource("colunasDeTexto")
    @DisplayName("RS-18: a palavra casa pelo começo de palavra, não pelo meio")
    void buscarDisponiveisAbertas_deveCasarPeloComecoDaPalavra_naoPeloMeio(String coluna) {
        long rioBranco = comValorNaColuna(coluna, "Rio Branco", HOJE.plusDays(1));
        long cursoNoRio = comValorNaColuna(coluna, "Curso no Rio", HOJE.plusDays(2));
        comValorNaColuna(coluna, "horário voluntário", HOJE.plusDays(3));

        assertThat(buscar(termo("rio"))).containsExactly(rioBranco, cursoNoRio);
    }

    @Test
    @DisplayName("RS-16: palavra com apóstrofo comum casa com o texto gravado com o comum ou com o tipográfico (RF-11 / CA-11, CO-3)")
    void buscarDisponiveisAbertas_deveCasarOApostrofoNasDuasGrafias() {
        long tituloTipografico = comValorNaColuna("titulo", "Oficina d’Arte para iniciantes", HOJE.plusDays(1));
        long cidadeComum = comValorNaColuna("cidade", "Santa Bárbara d'Oeste", HOJE.plusDays(2));

        assertThat(buscar(termo("d'arte"))).containsExactly(tituloTipografico);
        assertThat(buscar(termo("d'oeste"))).containsExactly(cidadeComum);
    }

    @Test
    @DisplayName("RS-18: a busca pública só compara os seis campos da lista")
    void buscarDisponiveisAbertas_deveCompararSoOsSeisCampos() {
        // organização "Coletivo Travessia", de Recife, com "Oficinas gratuitas de leitura e escrita." na descrição e a
        // responsável "Pessoa Fictícia" (maria@exemplo.com); oportunidade em Olinda, na Rua da Aurora, UF PE, presencial
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long categoria = categoriaPadrao();
        long roda = inserirParaBusca(organizacao, categoria, "Roda de conversa", "Encontro semanal em grupo.", "Olinda", "MULHERES",
                HOJE.plusDays(5), false);
        jdbc.update("UPDATE oportunidade SET link = 'https://exemplo.org/inscricao-aberta' WHERE id = ?", roda);
        long cidadao = inserirUsuario("joana@exemplo.com", "CIDADAO");
        jdbc.update("INSERT INTO inscricao (usuario_id, oportunidade_id, mensagem, status, criado_em) "
                + "VALUES (?, ?, 'Quero a turma noturna.', 'PENDENTE', NOW())", cidadao, roda);

        for (String foraDosSeisCampos : List.of("rua", "aurora", "pe", "https", "exemplo", "inscricao", "recife", "oficinas",
                "leitura", "escrita", "pessoa", "ficticia", "maria", "joana", "turma", "noturna", "presencial", "mulheres", "busca")) {
            assertThat(buscar(termo(foraDosSeisCampos))).as(foraDosSeisCampos).isEmpty();
        }
        for (String dentroDosSeisCampos : List.of("roda", "semanal", "olinda", "cidadania", "travessia")) {
            assertThat(buscar(termo(dentroDosSeisCampos))).as(dentroDosSeisCampos).containsExactly(roda);
        }
        assertThat(buscar(new TermoDaBusca("zzzz", Set.of(PublicoPrioritario.MULHERES), Set.of()))).containsExactly(roda);
        assertThat(buscar(new TermoDaBusca("zzzz", Set.of(), Set.of(categoria)))).containsExactly(roda);
    }

    @Test
    @DisplayName("RS-18: o público entra na consulta por código, não por texto")
    void buscarDisponiveisAbertas_deveCompararOPublicoPorCodigo() {
        long paraMulheres = inserirParaBusca(neutra(), categoriaPadrao(), TITULO_NEUTRO, DESCRICAO_NEUTRA, CIDADE_NEUTRA, "MULHERES",
                HOJE.plusDays(1), false);
        inserirParaBusca(neutra(), categoriaPadrao(), TITULO_NEUTRO, DESCRICAO_NEUTRA, CIDADE_NEUTRA, "GERAL", HOJE.plusDays(2), false);

        assertThat(buscar(new TermoDaBusca("zzzz", Set.of(PublicoPrioritario.MULHERES), Set.of()))).containsExactly(paraMulheres);
        assertThat(buscar(termo("mulheres"))).isEmpty();
        assertThat(buscar(termo("MULHERES"))).isEmpty();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"titulo", "descricao", "cidade", "categoria", "organizacao", "publico", "categoria pelo id",
            "duas palavras"})
    @DisplayName("RS-18, RS-14: a busca pública só encontra oportunidade disponível e aberta, por qualquer campo que case")
    void buscarDisponiveisAbertas_deveTrazerSoDisponivelEAberta_porQualquerCampo(String jeito) {
        boolean pelaOrganizacao = "organizacao".equals(jeito);
        long aprovada = inserirOrganizacao("maria@exemplo.com", pelaOrganizacao ? "Rede Girassol" : "Coletivo Travessia", "APROVADA");
        long pendente = inserirOrganizacao("joana@exemplo.com", pelaOrganizacao ? "Rede Girassol Norte" : "Associação Nova Aurora",
                "PENDENTE");
        long rejeitada = inserirOrganizacao("rita@exemplo.com", pelaOrganizacao ? "Rede Girassol Sul" : "Rede Ponte Aberta",
                "REJEITADA");
        long categoria = "categoria".equals(jeito) || "categoria pelo id".equals(jeito)
                ? inserirCategoria("Girassol digital", "girassoldigital") : categoriaPadrao();
        String titulo = "titulo".equals(jeito) ? "Girassol de leitura" : TITULO_NEUTRO;
        String descricao = "descricao".equals(jeito) || "duas palavras".equals(jeito) ? "Encontro do girassol." : DESCRICAO_NEUTRA;
        String cidade = "cidade".equals(jeito) ? "Girassol" : "duas palavras".equals(jeito) ? "Caruaru" : CIDADE_NEUTRA;
        String publico = "publico".equals(jeito) ? "MIGRANTES" : "GERAL";

        long certa = inserirParaBusca(aprovada, categoria, titulo, descricao, cidade, publico, HOJE.plusDays(5), false);
        inserirParaBusca(pendente, categoria, titulo, descricao, cidade, publico, HOJE.plusDays(5), false);
        inserirParaBusca(rejeitada, categoria, titulo, descricao, cidade, publico, HOJE.plusDays(5), false);
        inserirParaBusca(aprovada, categoria, titulo, descricao, cidade, publico, HOJE.plusDays(5), true);
        inserirParaBusca(aprovada, categoria, titulo, descricao, cidade, publico, HOJE.minusDays(1), false);

        List<TermoDaBusca> termos = switch (jeito) {
            case "publico" -> List.of(new TermoDaBusca("zzzz", Set.of(PublicoPrioritario.MIGRANTES), Set.of()));
            case "categoria pelo id" -> List.of(new TermoDaBusca("zzzz", Set.of(), Set.of(categoria)));
            case "duas palavras" -> List.of(termo("girassol"), termo("caruaru"));
            default -> List.of(termo("girassol"));
        };
        assertThat(buscar(termos)).containsExactly(certa);
    }

    @Test
    @DisplayName("RS-26, RF-15 / CA-14: buscarDisponiveisAbertas pagina com termos, conta o total certo e ignora a ordem do Pageable")
    void buscarDisponiveisAbertas_comTermos_devePaginarContarEIgnorarAOrdemDoPageable() {
        long[] rodas = new long[5];
        for (int i = 0; i < rodas.length; i++) {
            rodas[i] = inserirParaBusca(neutra(), categoriaPadrao(), "Roda " + i, DESCRICAO_NEUTRA, CIDADE_NEUTRA, "GERAL",
                    HOJE.plusDays(i + 1), false);
        }
        inserirParaBusca(neutra(), categoriaPadrao(), "Plantao um", DESCRICAO_NEUTRA, CIDADE_NEUTRA, "GERAL", HOJE.plusDays(1), false);
        inserirParaBusca(neutra(), categoriaPadrao(), "Plantao dois", DESCRICAO_NEUTRA, CIDADE_NEUTRA, "GERAL", HOJE.plusDays(2), false);

        Page<Oportunidade> pagina = oportunidadeRepository.buscarDisponiveisAbertas(null, null, List.of(termo("roda")), HOJE,
                PageRequest.of(1, 2, Sort.by(Sort.Direction.DESC, "titulo")));

        assertThat(ids(pagina.getContent())).containsExactly(rodas[2], rodas[3]);
        assertThat(pagina.getTotalElements()).isEqualTo(5);
        assertThat(pagina.getTotalPages()).isEqualTo(3);
    }

    // ---------- RS-14 com organização REJEITADA (rodada 1 do /gate da fatia 4) ----------

    @Test
    @DisplayName("RS-14: a busca pública não traz oportunidade de organização pendente, rejeitada ou removida")
    void buscarDisponiveisAbertas_naoDeveTrazerOportunidadeDeOrganizacaoRejeitadaOuPendente() {
        long aprovada = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long rejeitada = inserirOrganizacao("joana@exemplo.com", "Associação Nova Aurora", "REJEITADA");
        long pendente = inserirOrganizacao("rita@exemplo.com", "Rede Ponte Aberta", "PENDENTE");
        long disponivel = inserirOportunidade(aprovada, "Oficina disponivel", "Recife", HOJE.plusDays(5), false);
        inserirOportunidade(aprovada, "Oficina removida", "Recife", HOJE.plusDays(5), true);
        inserirOportunidade(rejeitada, "Oficina de rejeitada", "Recife", HOJE.plusDays(5), false);
        inserirOportunidade(pendente, "Oficina de pendente", "Recife", HOJE.plusDays(5), false);

        Page<Oportunidade> pagina = oportunidadeRepository.buscarDisponiveisAbertas(null, null, List.of(), HOJE, PAGINA);

        assertThat(ids(pagina.getContent())).containsExactly(disponivel);
        assertThat(pagina.getTotalElements()).isEqualTo(1);
    }

    // ---------- trava otimista (UC-17, UC-18; RS-50, rodada 1 do /gate) ----------

    @Test
    @DisplayName("RS-50: edição que leu antes da remoção recebe 409 e a oportunidade continua removida")
    void saveAndFlush_deveFalharPelaVersao_quandoACopiaLidaAntesDaRemocaoEGravada() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long id = inserirOportunidade(organizacao, "Oficina de curriculo", "Recife", HOJE.plusDays(30), false);
        // duas leituras, cada uma no seu contexto: a edição da dona e a remoção pelo ADMIN leram a mesma versão
        Oportunidade daEdicao = oportunidadeRepository.findById(id).orElseThrow();
        Oportunidade daRemocao = oportunidadeRepository.findById(id).orElseThrow();

        ReflectionTestUtils.setField(daRemocao, "removida", true);
        oportunidadeRepository.saveAndFlush(daRemocao);

        ReflectionTestUtils.setField(daEdicao, "vagas", 40);
        assertThrows(OptimisticLockingFailureException.class, () -> oportunidadeRepository.saveAndFlush(daEdicao));

        Map<String, Object> linha = jdbc.queryForMap("SELECT removida, vagas, versao FROM oportunidade WHERE id = ?", id);
        assertThat(linha.get("removida")).isEqualTo(true);
        assertThat(linha.get("vagas")).isEqualTo(20);
        assertThat(((Number) linha.get("versao")).longValue()).isEqualTo(1L);
    }

    // ---------- contagens dos indicadores (UC-12) e oportunidades da organização (UC-08) ----------

    /** Na categoria e no público pedidos: duas que contam e cinco que não contam (RS-14). */
    private long[] cenarioDeContagem() {
        long aprovada = inserirOrganizacao("aprovada@exemplo.com", "Coletivo Travessia", "APROVADA");
        long pendente = inserirOrganizacao("pendente@exemplo.com", "Rede Pendente", "PENDENTE");
        long rejeitada = inserirOrganizacao("rejeitada@exemplo.com", "Rede Rejeitada", "REJEITADA");
        long categoria = inserirCategoria("Categoria contada", "categoriacontada");
        long outra = inserirCategoria("Outra categoria", "outracategoria");
        LocalDateTime criada = LocalDateTime.of(2026, 11, 20, 9, 0);
        // contam: prazo hoje e prazo futuro, removida falso, organização aprovada
        inserirOportunidade(aprovada, categoria, "Prazo hoje", "prazohoje", "Recife", "MULHERES", HOJE, false, criada);
        inserirOportunidade(aprovada, categoria, "Prazo futuro", "prazofuturo", "Olinda", "MULHERES", HOJE.plusDays(10), false, criada);
        // não contam
        inserirOportunidade(aprovada, categoria, "Prazo ontem", "prazoontem", "Recife", "MULHERES", HOJE.minusDays(1), false, criada);
        inserirOportunidade(aprovada, categoria, "Removida", "removida", "Recife", "MULHERES", HOJE.plusDays(10), true, criada);
        inserirOportunidade(pendente, categoria, "Da pendente", "dapendente", "Recife", "MULHERES", HOJE.plusDays(10), false, criada);
        inserirOportunidade(rejeitada, categoria, "Da rejeitada", "darejeitada", "Recife", "MULHERES", HOJE.plusDays(10), false, criada);
        inserirOportunidade(aprovada, outra, "Outro grupo", "outrogrupo", "Recife", "GERAL", HOJE.plusDays(10), false, criada);
        return new long[] {categoria, outra};
    }

    /** Cada linha [chave, total] das consultas agrupadas, como mapa (classes.md, consultas JPQL). */
    private static Map<Object, Long> porChave(List<Object[]> linhas) {
        Map<Object, Long> mapa = new HashMap<>();
        for (Object[] linha : linhas) {
            assertThat(linha).hasSize(2);
            assertThat(mapa.put(linha[0], ((Number) linha[1]).longValue())).as("chave repetida: %s", linha[0]).isNull();
        }
        return mapa;
    }

    @Test
    @DisplayName("RF-26 / CA-1, RS-14: as duas consultas agrupadas contam só as disponíveis e abertas e não trazem categoria nem público sem oportunidade")
    void contarDisponiveisAbertasAgrupadas_devemContarSoAsDisponiveisEAbertas() {
        long[] categorias = cenarioDeContagem();

        // [Long categoriaId, Long total]; a categoria padrão, sem oportunidade, não vem
        assertThat(porChave(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorCategoria(HOJE)))
                .containsOnly(Map.entry(categorias[0], 2L), Map.entry(categorias[1], 1L))
                .doesNotContainKey(categoriaPadrao());
        // [PublicoPrioritario, Long total]; MIGRANTES e os outros sem oportunidade não vêm
        assertThat(porChave(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(HOJE)))
                .containsOnly(Map.entry(PublicoPrioritario.MULHERES, 2L), Map.entry(PublicoPrioritario.GERAL, 1L));
        // o prazo é comparado com o hoje recebido: amanhã, a de prazo hoje já não conta
        assertThat(porChave(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorCategoria(HOJE.plusDays(1))))
                .containsOnly(Map.entry(categorias[0], 1L), Map.entry(categorias[1], 1L));
        assertThat(porChave(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(HOJE.plusDays(1))))
                .containsOnly(Map.entry(PublicoPrioritario.MULHERES, 1L), Map.entry(PublicoPrioritario.GERAL, 1L));
    }

    @Test
    @DisplayName("RF-26 / CA-2: sem oportunidade disponível e aberta, as duas consultas agrupadas vêm vazias")
    void contarDisponiveisAbertasAgrupadas_devemVirVazias_semOportunidades() {
        assertThat(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorCategoria(HOJE)).isEmpty();
        assertThat(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(HOJE)).isEmpty();
    }

    @Test
    @DisplayName("RS-50, RF-27 / CA-11: findByOrganizacaoIdAndRemovidaFalse traz só as não removidas da organização")
    void findByOrganizacaoIdAndRemovidaFalse_deveTrazerSoAsNaoRemovidasDaOrganizacao() {
        long organizacao = inserirOrganizacao("aprovada@exemplo.com", "Coletivo Travessia", "APROVADA");
        long outra = inserirOrganizacao("outra@exemplo.com", "Rede Vizinha", "APROVADA");
        long aberta = inserirOportunidade(organizacao, "Aberta", "Recife", HOJE.plusDays(10), false);
        long vencida = inserirOportunidade(organizacao, "Vencida", "Recife", HOJE.minusDays(10), false);
        inserirOportunidade(organizacao, "Removida", "Recife", HOJE.plusDays(10), true);
        inserirOportunidade(outra, "De outra", "Recife", HOJE.plusDays(10), false);

        List<Oportunidade> encontradas = oportunidadeRepository.findByOrganizacaoIdAndRemovidaFalse(organizacao);

        assertThat(ids(encontradas)).containsExactlyInAnyOrder(aberta, vencida);
    }
}
