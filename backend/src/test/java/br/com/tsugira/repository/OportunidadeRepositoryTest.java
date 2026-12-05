package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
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
 * Consultas de oportunidade no MySQL real, schema tsugira_test (UC-10, UC-15 a UC-18, UC-30; ADR-014, ADR-038).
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

    // ---------- buscarDisponiveisAbertas (UC-10) ----------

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

        Page<Oportunidade> pagina = oportunidadeRepository.buscarDisponiveisAbertas(null, null, null, null, HOJE, PAGINA);

        assertThat(ids(pagina.getContent())).containsExactly(hoje, hojeTambem, depois);
        assertThat(pagina.getTotalElements()).isEqualTo(3);
    }

    @Test
    @DisplayName("RF-15 / CA-2 a CA-4: cidade, categoria e público filtram juntos; a cidade compara o nome inteiro, sem maiúsculas nem acentos")
    void buscarDisponiveisAbertas_deveAplicarOsFiltros() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long educacao = inserirCategoria("Educação financeira", "educacaofinanceira");
        long outra = categoriaPadrao();
        LocalDateTime criada = LocalDateTime.of(2026, 11, 20, 9, 0);
        long certa = inserirOportunidade(organizacao, educacao, "Oficina certa", "oficinacerta", "São Paulo", "MULHERES",
                HOJE.plusDays(5), false, criada);
        inserirOportunidade(organizacao, outra, "Outra categoria", "outracategoria", "São Paulo", "MULHERES", HOJE.plusDays(5), false,
                criada);
        inserirOportunidade(organizacao, educacao, "Outro publico", "outropublico", "São Paulo", "GERAL", HOJE.plusDays(5), false,
                criada);
        inserirOportunidade(organizacao, educacao, "Outra cidade", "outracidade", "São Paulo de Olivença", "MULHERES",
                HOJE.plusDays(5), false, criada);

        assertThat(ids(oportunidadeRepository.buscarDisponiveisAbertas("sao paulo", educacao, PublicoPrioritario.MULHERES, null, HOJE,
                PAGINA).getContent())).containsExactly(certa);
        assertThat(oportunidadeRepository.buscarDisponiveisAbertas("São", null, null, null, HOJE, PAGINA).getContent()).isEmpty();
    }

    @Test
    @DisplayName("RS-18: aspas e comandos SQL no filtro de cidade são texto e devolvem lista vazia (RF-15 / CA-7)")
    void buscarDisponiveisAbertas_deveTratarSqlComoTexto() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        inserirOportunidade(organizacao, "Oficina de curriculo", "Recife", HOJE.plusDays(5), false);

        assertThat(oportunidadeRepository.buscarDisponiveisAbertas("' OR '1'='1", null, null, null, HOJE, PAGINA).getContent()).isEmpty();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM oportunidade", Long.class)).isEqualTo(1L);
    }

    // ---------- buscarDisponiveisAbertas com texto (UC-10, publicação de teste; RF-15 / CA-14) ----------

    /** Oportunidade aberta em Recife com a descrição escolhida (a do helper padrão tem "Oficina"). */
    private long inserirComDescricao(long organizacaoId, String titulo, String descricao, LocalDate prazo) {
        long id = inserirOportunidade(organizacaoId, titulo, "Recife", prazo, false);
        jdbc.update("UPDATE oportunidade SET descricao = ? WHERE id = ?", descricao, id);
        return id;
    }

    private List<Object> comTexto(String texto) {
        return ids(oportunidadeRepository.buscarDisponiveisAbertas(null, null, null, texto, HOJE, PAGINA).getContent());
    }

    @Test
    @DisplayName("RF-15 / CA-14: buscarDisponiveisAbertas com texto encontra o trecho no título ou na descrição, sem diferenciar maiúsculas nem acentos, e ignora o texto nulo")
    void buscarDisponiveisAbertas_comTexto_deveProcurarNoTituloOuNaDescricao() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long noTitulo = inserirComDescricao(organizacao, "Curso de informática básica", "Aulas de computador em grupos pequenos.",
                HOJE.plusDays(5));
        long naDescricao = inserirComDescricao(organizacao, "Mutirão de documentos", "Emissão de RG e segunda via de certidão.",
                HOJE.plusDays(3));
        long semTrecho = inserirComDescricao(organizacao, "Plantão jurídico", "Atendimento sobre direitos.", HOJE.plusDays(1));

        assertThat(comTexto("INFORMATICA")).containsExactly(noTitulo);
        assertThat(comTexto("Básica")).containsExactly(noTitulo);
        assertThat(comTexto("certidao")).containsExactly(naDescricao);
        assertThat(comTexto("de")).containsExactly(naDescricao, noTitulo);
        assertThat(comTexto(null)).containsExactly(semTrecho, naDescricao, noTitulo);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"%%", "__", "_o", "%", "_", "'", "\"", "\\"})
    @DisplayName("RS-18: o texto da busca pública trata aspas, %, _ e barra invertida como texto")
    void buscarDisponiveisAbertas_comTexto_deveTratarCuringasComoTexto(String texto) {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        inserirComDescricao(organizacao, "Oficina de curriculo", "Montagem do primeiro curriculo.", HOJE.plusDays(5));

        assertThat(comTexto(texto)).isEmpty();
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM oportunidade", Long.class)).isEqualTo(1L);
    }

    @Test
    @DisplayName("RS-18: o texto da busca pública encontra %, _, aspas e a barra invertida quando estão no título ou na descrição")
    void buscarDisponiveisAbertas_comTexto_deveEncontrarCaracteresEspeciaisComoTexto() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long cem = inserirComDescricao(organizacao, "Curso 100% gratuito", "Aulas de computador.", HOJE.plusDays(1));
        inserirComDescricao(organizacao, "Curso 1000 gratuito", "Aulas de computador.", HOJE.plusDays(2));
        long sublinhado = inserirComDescricao(organizacao, "Oficina_Leitura", "Aulas de computador.", HOJE.plusDays(3));
        inserirComDescricao(organizacao, "Rota Livre", "Aulas de computador.", HOJE.plusDays(4));
        long aspas = inserirComDescricao(organizacao, "Roda de conversa", "Com a educadora Maria D'Ávila.", HOJE.plusDays(5));
        long barra = inserirComDescricao(organizacao, "Barra\\Invertida", "Aulas de computador.", HOJE.plusDays(6));

        assertThat(comTexto("100%")).containsExactly(cem);
        assertThat(comTexto("a_l")).containsExactly(sublinhado);
        assertThat(comTexto("d'a")).containsExactly(aspas);
        assertThat(comTexto("a\\i")).containsExactly(barra);
    }

    @Test
    @DisplayName("RS-18: o texto da busca pública só compara título e descrição")
    void buscarDisponiveisAbertas_comTexto_deveCompararSoTituloEDescricao() {
        // organização com "leitura" na descrição; oportunidade em Olinda, na Rua da Aurora, para MULHERES, PRESENCIAL,
        // na categoria padrão (Documentação e cidadania) e com a chave "rodadeconversa"
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long roda = inserirOportunidade(organizacao, "Roda de conversa", "Olinda", HOJE.plusDays(5), false);
        jdbc.update("UPDATE oportunidade SET descricao = 'Encontro semanal em grupo.' WHERE id = ?", roda);

        assertThat(comTexto("conversa")).containsExactly(roda);
        for (String foraDoTituloEDaDescricao : List.of("olinda", "aurora", "travessia", "leitura", "mulheres", "presencial",
                "cidadania", "rodadeconversa")) {
            assertThat(comTexto(foraDoTituloEDaDescricao)).as(foraDoTituloEDaDescricao).isEmpty();
        }
    }

    @Test
    @DisplayName("RS-18, RS-14: o texto da busca pública só encontra oportunidade disponível e aberta")
    void buscarDisponiveisAbertas_comTexto_deveTrazerSoDisponivelEAberta() {
        long aprovada = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long pendente = inserirOrganizacao("joana@exemplo.com", "Associação Nova Aurora", "PENDENTE");
        long rejeitada = inserirOrganizacao("rita@exemplo.com", "Rede Ponte Aberta", "REJEITADA");
        long depois = inserirOportunidade(aprovada, "Oficina depois", "Recife", HOJE.plusDays(5), false);
        long hoje = inserirOportunidade(aprovada, "Oficina hoje", "Recife", HOJE, false);
        inserirOportunidade(aprovada, "Oficina encerrada", "Recife", HOJE.minusDays(1), false);
        inserirOportunidade(aprovada, "Oficina removida", "Recife", HOJE.plusDays(3), true);
        inserirOportunidade(pendente, "Oficina de pendente", "Recife", HOJE.plusDays(3), false);
        inserirOportunidade(rejeitada, "Oficina de rejeitada", "Recife", HOJE.plusDays(3), false);

        assertThat(comTexto("oficina")).containsExactly(hoje, depois);
    }

    @Test
    @DisplayName("RS-26, RF-15 / CA-14: buscarDisponiveisAbertas pagina com texto e conta o total certo")
    void buscarDisponiveisAbertas_comTexto_devePaginarEContar() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long[] rodas = new long[5];
        for (int i = 0; i < rodas.length; i++) {
            rodas[i] = inserirComDescricao(organizacao, "Roda " + i, "Encontro semanal em grupo.", HOJE.plusDays(i + 1));
        }
        inserirOportunidade(organizacao, "Plantao um", "Recife", HOJE.plusDays(1), false);
        inserirOportunidade(organizacao, "Plantao dois", "Recife", HOJE.plusDays(2), false);

        Page<Oportunidade> pagina = oportunidadeRepository.buscarDisponiveisAbertas(null, null, null, "roda", HOJE,
                PageRequest.of(1, 2));

        assertThat(ids(pagina.getContent())).containsExactly(rodas[2], rodas[3]);
        assertThat(pagina.getTotalElements()).isEqualTo(5);
        assertThat(pagina.getTotalPages()).isEqualTo(3);
    }

    // ---------- sugerirCidades (UC-10) ----------

    @Test
    @DisplayName("RF-15 / CA-8: as sugestões não repetem a cidade que só difere em maiúsculas ou acentos")
    void sugerirCidades_naoDeveRepetirCidadeQueSoDifereEmMaiusculasOuAcentos() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        inserirOportunidade(organizacao, "Oficina um", "São Paulo", HOJE.plusDays(5), false);
        inserirOportunidade(organizacao, "Oficina dois", "SAO PAULO", HOJE.plusDays(5), false);
        inserirOportunidade(organizacao, "Oficina tres", "são paulo", HOJE.plusDays(5), false);
        inserirOportunidade(organizacao, "Oficina quatro", "Santos", HOJE.plusDays(5), false);

        List<String> sugestoes = oportunidadeRepository.sugerirCidades("sa", HOJE, PageRequest.of(0, 10));

        // ordem alfabética do agrupamento da coluna: "santos" vem antes de "sao paulo"
        assertThat(sugestoes).hasSize(2);
        assertThat(sugestoes.get(0)).isEqualTo("Santos");
        assertThat(sugestoes.get(1)).isEqualToIgnoringCase("são paulo");
    }

    @Test
    @DisplayName("RF-15 / CA-8, RS-26: o limite de 10 conta cidades, não oportunidades, e a ordem é alfabética")
    void sugerirCidades_deveLimitarA10CidadesEmOrdemAlfabetica() {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        String[] cidades = {"Recife K", "Recife A", "Recife B", "Recife C", "Recife D", "Recife E", "Recife F", "Recife G",
                "Recife H", "Recife I", "Recife J"};
        for (int i = 0; i < cidades.length; i++) {
            // duas oportunidades por cidade: sem o agrupamento, as 10 primeiras linhas trariam 5 cidades
            inserirOportunidade(organizacao, "Oficina " + i + " a", cidades[i], HOJE.plusDays(5), false);
            inserirOportunidade(organizacao, "Oficina " + i + " b", cidades[i], HOJE.plusDays(5), false);
        }

        List<String> sugestoes = oportunidadeRepository.sugerirCidades("rec", HOJE, PageRequest.of(0, 10));

        assertThat(sugestoes).containsExactly("Recife A", "Recife B", "Recife C", "Recife D", "Recife E", "Recife F", "Recife G",
                "Recife H", "Recife I", "Recife J");
    }

    @Test
    @DisplayName("RS-14: as sugestões vêm só de oportunidades disponíveis e abertas, e a cidade começa com o termo")
    void sugerirCidades_deveConsiderarSoDisponiveisAbertasQueComecamComOTermo() {
        long aprovada = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long pendente = inserirOrganizacao("joana@exemplo.com", "Associação Nova Aurora", "PENDENTE");
        inserirOportunidade(aprovada, "Oficina aberta", "Olinda", HOJE, false);
        inserirOportunidade(aprovada, "Oficina encerrada", "Olivença", HOJE.minusDays(1), false);
        inserirOportunidade(aprovada, "Oficina removida", "Oliveira", HOJE.plusDays(5), true);
        inserirOportunidade(pendente, "Oficina de pendente", "Olímpia", HOJE.plusDays(5), false);
        inserirOportunidade(aprovada, "Oficina no meio", "Vila Olinda", HOJE.plusDays(5), false);

        assertThat(oportunidadeRepository.sugerirCidades("oli", HOJE, PageRequest.of(0, 10))).containsExactly("Olinda");
    }

    @ParameterizedTest(name = "termo \"{0}\"")
    @ValueSource(strings = {"%", "_", "R%", "Re_ife"})
    @DisplayName("RS-18: % e _ do termo das sugestões são texto, não curinga (RF-15 / CA-8)")
    void sugerirCidades_deveTratarCuringaComoTexto(String termo) {
        long organizacao = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        inserirOportunidade(organizacao, "Oficina de curriculo", "Recife", HOJE.plusDays(5), false);

        assertThat(oportunidadeRepository.sugerirCidades(termo, HOJE, PageRequest.of(0, 10))).isEmpty();
    }

    // ---------- RS-14 e RS-09 com organização REJEITADA (rodada 1 do /gate) ----------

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

        Page<Oportunidade> pagina = oportunidadeRepository.buscarDisponiveisAbertas(null, null, null, null, HOJE, PAGINA);

        assertThat(ids(pagina.getContent())).containsExactly(disponivel);
        assertThat(pagina.getTotalElements()).isEqualTo(1);
    }

    @Test
    @DisplayName("RS-09: as sugestões só trazem cidade de oportunidade disponível e aberta")
    void sugerirCidades_naoDeveSugerirCidadeQueSoApareceEmOportunidadeIndisponivel() {
        long aprovada = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long rejeitada = inserirOrganizacao("joana@exemplo.com", "Associação Nova Aurora", "REJEITADA");
        long pendente = inserirOrganizacao("rita@exemplo.com", "Rede Ponte Aberta", "PENDENTE");
        // a cidade do cadastro da aprovada ("Recife") não tem oportunidade e não é sugerida
        inserirOportunidade(aprovada, "Oficina aberta", "Maceio", HOJE, false);
        inserirOportunidade(rejeitada, "Oficina de rejeitada", "Macapa", HOJE.plusDays(5), false);
        inserirOportunidade(pendente, "Oficina de pendente", "Macae", HOJE.plusDays(5), false);
        inserirOportunidade(aprovada, "Oficina removida", "Macaiba", HOJE.plusDays(5), true);
        inserirOportunidade(aprovada, "Oficina encerrada", "Macaubas", HOJE.minusDays(1), false);

        assertThat(oportunidadeRepository.sugerirCidades("mac", HOJE, PageRequest.of(0, 10))).containsExactly("Maceio");
        assertThat(oportunidadeRepository.sugerirCidades("rec", HOJE, PageRequest.of(0, 10))).isEmpty();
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
