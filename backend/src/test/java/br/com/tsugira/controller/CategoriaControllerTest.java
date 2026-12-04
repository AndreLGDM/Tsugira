package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.service.TokenService;

/**
 * Endpoints de categoria (fatia 3), pela aplicação inteira, com a cadeia de segurança ativa e o
 * schema tsugira_test (UC-09, UC-28, UC-29, UC-30; RF-09, RF-10, RS-16, RS-49).
 */
class CategoriaControllerTest extends TesteDeIntegracao {

    private static final long ID_INEXISTENTE = 999_999_999L;
    private static final String MOTIVO = "Nome mais claro para quem procura.";
    private static final String MENSAGEM_SEM_NOME = "Informe o nome da categoria.";
    private static final String MENSAGEM_TAMANHO_NOME = "O nome deve ter de 3 a 60 caracteres.";
    private static final String MENSAGEM_SEM_LETRA = "Escreva o nome com pelo menos uma letra.";
    private static final String MENSAGEM_SEM_MOTIVO = "Informe o motivo.";
    private static final String MENSAGEM_TAMANHO_MOTIVO = "O motivo deve ter de 10 a 500 caracteres.";
    private static final String MENSAGEM_EM_USO = "Esta categoria tem ou já teve oportunidades vinculadas e não pode ser removida. "
            + "Se o nome não serve mais, edite a categoria.";
    private static final String MENSAGEM_405 = "Método não permitido para este recurso.";
    /** Marca, nos casos parametrizados, o campo que não vai no corpo. */
    private static final Object AUSENTE = new Object();

    @Autowired
    private TokenService tokenService;

    // ---------- montagem dos dados (fictícios) ----------

    private long inserirUsuario(String nome, String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES (?, ?, ?, ?, ?, true, NOW())",
                nome, email, "x".repeat(60), "ADMIN".equals(perfil) ? null : "1990-05-10", perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    private long inserirOrganizacao(long usuarioId, String status) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, 'Coletivo Travessia', 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, ?, NULL, NOW())",
                usuarioId, status);
        return jdbc.queryForObject("SELECT id FROM organizacao WHERE usuario_id = ?", Long.class, usuarioId);
    }

    /** Oportunidade gravada direto no banco, com as colunas obrigatórias da V1 e da V3 (a API dela é da fatia 4). */
    private void inserirOportunidade(long categoriaId, boolean removida) {
        long organizacaoId = inserirOrganizacao(inserirUsuario("Maria Souza", "maria@exemplo.com", "ORGANIZACAO"), "APROVADA");
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) VALUES (?, ?, 'Oficina de currículo', "
                + "'Oficina gratuita para montar o primeiro currículo.', 'MULHERES', 'PRESENCIAL', 'Recife', 'PE', "
                + "'2027-03-01', 20, NULL, ?, '2027-03-01 09:00:00', NOW(), 'oficinadecurriculo')", organizacaoId, categoriaId, removida);
    }

    private Cookie sessaoDe(long usuarioId) {
        return new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(usuarioId).getValue());
    }

    private Cookie sessaoDoAdmin() {
        return sessaoDe(inserirUsuario("Carla Mendes", "carla.admin@exemplo.com", "ADMIN"));
    }

    /** A chave vem escrita no teste, como CategoriaService.chaveDe a calcularia (RF-09 / CA-19). */
    private long inserirCategoria(String nome, String chave) {
        jdbc.update("INSERT INTO categoria (nome, chave) VALUES (?, ?)", nome, chave);
        return jdbc.queryForObject("SELECT MAX(id) FROM categoria", Long.class);
    }

    private String chaveNoBanco(long id) {
        return jdbc.queryForObject("SELECT chave FROM categoria WHERE id = ?", String.class, id);
    }

    private long idDe(String nome) {
        return jdbc.queryForObject("SELECT id FROM categoria WHERE nome = ?", Long.class, nome);
    }

    /** O 409 da consulta pela chave traz o nome gravado da categoria que já existe (RF-09 / CA-2, CA-19). */
    private static String jaExiste(String nomeGravado) {
        return "Já existe a categoria \"" + nomeGravado + "\".";
    }

    /** O nome gravado, ou null se a categoria não existe mais. */
    private String nomeNoBanco(long id) {
        List<String> nomes = jdbc.queryForList("SELECT nome FROM categoria WHERE id = ?", String.class, id);
        return nomes.isEmpty() ? null : nomes.get(0);
    }

    private long contarCategorias() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class);
    }

    private long contarRegistros() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM decisao_categoria", Long.class);
    }

    /** O histórico de uma categoria, lido direto da tabela: não há operação de leitura (RS-49). */
    private List<Map<String, Object>> registros(long categoriaId) {
        return jdbc.queryForList("SELECT acao, nome_anterior, nome_novo, motivo, autor_id, decidido_em "
                + "FROM decisao_categoria WHERE categoria_id = ? ORDER BY id", categoriaId);
    }

    private static Map<String, Object> corpoComNome(Object nome) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        if (nome != AUSENTE) {
            corpo.put("nome", nome);
        }
        return corpo;
    }

    private static Map<String, Object> corpoDeRenomeacao(Object nome, Object motivo) {
        Map<String, Object> corpo = corpoComNome(nome);
        if (motivo != AUSENTE) {
            corpo.put("motivo", motivo);
        }
        return corpo;
    }

    private static Map<String, Object> corpoDeRemocao(Object motivo) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        if (motivo != AUSENTE) {
            corpo.put("motivo", motivo);
        }
        return corpo;
    }

    private MockHttpServletRequestBuilder criar(Cookie sessao, Object corpo) {
        return post("/api/categorias").cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder renomear(Cookie sessao, long id, Object corpo) {
        return put("/api/categorias/{id}", id).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder remover(Cookie sessao, long id, Object corpo) {
        return post("/api/categorias/{id}/remocao", id).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private static long idDaResposta(MvcResult resultado) throws Exception {
        return ((Number) JsonPath.read(resultado.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.id")).longValue();
    }

    private List<Map<String, Object>> listaPublica() throws Exception {
        String corpo = mvc.perform(get("/api/categorias"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        return JsonPath.read(corpo, "$[*]");
    }

    private List<String> nomesDaListaPublica() throws Exception {
        return listaPublica().stream().map(item -> (String) item.get("nome")).toList();
    }

    // ---------- listar (UC-09) ----------

    @Test
    @DisplayName("RF-09 / CA-4, RS-09, RS-22: sem login, a lista responde 200 em ordem alfabética, cada categoria só com id e nome")
    void listar_deveResponder200EmOrdemAlfabetica_semSessao() throws Exception {
        List<Map<String, Object>> lista = listaPublica();

        assertThat(lista).extracting(item -> item.get("nome")).containsExactly(
                "Documentação e cidadania", "Empreendedorismo", "Emprego e renda", "Inclusão digital",
                "Orientação jurídica", "Qualificação profissional");
        assertThat(lista).allSatisfy(item -> assertThat(item.keySet()).isEqualTo(Set.of("id", "nome")));
    }

    @Test
    @DisplayName("RF-10 / CA-1: com o banco recém-criado, a lista tem exatamente as seis categorias iniciais")
    void listar_deveTrazerAsSeisCategoriasIniciais() throws Exception {
        assertThat(nomesDaListaPublica()).containsExactlyInAnyOrderElementsOf(CATEGORIAS_INICIAIS);
    }

    // ---------- criar (UC-28) ----------

    @Test
    @DisplayName("RF-09 / CA-1: o ADMIN cria a categoria, a API responde 201 e a lista passa a trazê-la")
    void criar_deveResponder201EAparecerNaLista() throws Exception {
        mvc.perform(criar(sessaoDoAdmin(), corpoComNome("Educação financeira")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.nome").value("Educação financeira"));

        assertThat(nomesDaListaPublica()).contains("Educação financeira");
    }

    @Test
    @DisplayName("RS-16: o nome da categoria é gravado e devolvido normalizado")
    void criar_deveGravarEDevolverNomeNormalizado() throws Exception {
        MvcResult resultado = mvc.perform(criar(sessaoDoAdmin(), corpoComNome("  Educação​   financeira ")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Educação financeira"))
                .andReturn();
        long id = idDaResposta(resultado);

        assertThat(nomeNoBanco(id)).isEqualTo("Educação financeira");
        assertThat(nomesDaListaPublica()).contains("Educação financeira");
        assertThat(registros(id)).singleElement()
                .satisfies(registro -> assertThat(registro.get("nome_novo")).isEqualTo("Educação financeira"));
    }

    @Test
    @DisplayName("RF-09 / CA-2: criar \"inclusão digital\" com \"Inclusão digital\" gravada responde 409 e nada é criado")
    void criar_deveResponder409_quandoNomeJaExiste() throws Exception {
        long categorias = contarCategorias();

        mvc.perform(criar(sessaoDoAdmin(), corpoComNome("inclusão digital")))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(jaExiste("Inclusão digital")));

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RF-09 / CA-16: dois pedidos seguidos com o mesmo nome terminam com um 201, um 409, uma categoria e um registro CRIADA")
    void criar_deveResponder201E409_quandoPedidoRepetido() throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long categorias = contarCategorias();

        mvc.perform(criar(sessao, corpoComNome("Educação financeira"))).andExpect(status().isCreated());
        // em sequência, o segundo pedido é pego pela consulta, que traz o nome gravado
        mvc.perform(criar(sessao, corpoComNome("Educação financeira")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(jaExiste("Educação financeira")));

        assertThat(contarCategorias()).isEqualTo(categorias + 1);
        assertThat(contarRegistros()).isEqualTo(1);
    }

    static Stream<String> variantesDeInclusaoDigital() {
        return Stream.of("Inclusão digital ", " Inclusão digital", "Inclusão  digital", "Inclusão digital",
                "Inclusão​ digital", "‮Inclusão digital", "Inclusão digitalㅤ");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("variantesDeInclusaoDigital")
    @DisplayName("RS-16: nome de categoria com espaço a mais ou caractere invisível é o mesmo nome")
    void criarERenomear_devemResponder409_quandoNomeNormalizadoJaExiste(String variante) throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long outra = inserirCategoria("Educação financeira", "educacaofinanceira");
        long categorias = contarCategorias();

        mvc.perform(criar(sessao, corpoComNome(variante)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(jaExiste("Inclusão digital")));
        mvc.perform(renomear(sessao, outra, corpoDeRenomeacao(variante, MOTIVO)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(jaExiste("Inclusão digital")));

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(nomesDaListaPublica()).filteredOn(nome -> nome.contains("digital")).containsExactly("Inclusão digital");
        assertThat(nomeNoBanco(outra)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    static Stream<Arguments> nomesInvalidosDepoisDeNormalizar() {
        return Stream.of(
                Arguments.of("só espaços", "   ", MENSAGEM_SEM_NOME),
                Arguments.of("só U+200B", "​", MENSAGEM_SEM_NOME),
                Arguments.of("três U+3164", "ㅤㅤㅤ", MENSAGEM_SEM_NOME),
                Arguments.of("2 caracteres (CA-3)", "Ab", MENSAGEM_TAMANHO_NOME),
                Arguments.of("2 caracteres com espaços nas pontas", " Ab ", MENSAGEM_TAMANHO_NOME),
                Arguments.of("2 letras com U+200B no meio", "A​b", MENSAGEM_TAMANHO_NOME),
                Arguments.of("61 caracteres (CA-3)", "Q".repeat(61), MENSAGEM_TAMANHO_NOME),
                Arguments.of("só números", "123", MENSAGEM_SEM_LETRA),
                Arguments.of("só traços", "---", MENSAGEM_SEM_LETRA));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesInvalidosDepoisDeNormalizar")
    @DisplayName("RS-16: nome de categoria vazio, fora do tamanho ou sem letra depois de normalizado responde 400 e nada é gravado (RF-09 / CA-3, CA-15)")
    void criarERenomear_devemResponder400_quandoNomeInvalidoDepoisDeNormalizar(String caso, String nome, String mensagem)
            throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long existente = inserirCategoria("Educação financeira", "educacaofinanceira");
        long categorias = contarCategorias();

        mvc.perform(criar(sessao, corpoComNome(nome)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.nome").value(mensagem));
        mvc.perform(renomear(sessao, existente, corpoDeRenomeacao(nome, MOTIVO)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.nome").value(mensagem));

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(nomeNoBanco(existente)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    @ParameterizedTest(name = "{0} caracteres")
    @ValueSource(ints = {3, 60})
    @DisplayName("RF-09 / CA-15, RS-16: nome de categoria com 3 e com 60 caracteres é aceito")
    void criar_deveAceitarNome_nosLimites(int tamanho) throws Exception {
        String nome = tamanho == 3 ? "Ana" : "Qualificação profissional para trabalho com tecnologia e art";
        assertThat(nome).hasSize(tamanho);

        mvc.perform(criar(sessaoDoAdmin(), corpoComNome(nome)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value(nome));
    }

    @Test
    @DisplayName("RS-16: nome de categoria acima de 200 caracteres no valor bruto responde 400 sem ser normalizado")
    void criarERenomear_devemResponder400_quandoValorBrutoPassaDe200() throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long existente = inserirCategoria("Educação financeira", "educacaofinanceira");
        long categorias = contarCategorias();
        String anaCom198Espacos = "Ana" + " ".repeat(198);
        String duzentosEUmU200B = "​".repeat(201);

        for (String nome : List.of(anaCom198Espacos, duzentosEUmU200B)) {
            assertThat(nome).hasSize(201);
            mvc.perform(criar(sessao, corpoComNome(nome)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.nome").value(MENSAGEM_TAMANHO_NOME));
            mvc.perform(renomear(sessao, existente, corpoDeRenomeacao(nome, MOTIVO)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.nome").value(MENSAGEM_TAMANHO_NOME));
        }

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(nomeNoBanco(existente)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RF-09 / CA-15, RS-16: com 200 caracteres no valor bruto, o nome é aceito e gravado normalizado")
    void criar_deveAceitar200CaracteresBrutos() throws Exception {
        Cookie sessao = sessaoDoAdmin();
        String anaCom197Espacos = "Ana" + " ".repeat(197);
        String educacaoCom181Espacos = " ".repeat(181) + "Educação financeira";
        assertThat(anaCom197Espacos).hasSize(200);
        assertThat(educacaoCom181Espacos).hasSize(200);

        mvc.perform(criar(sessao, corpoComNome(anaCom197Espacos)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Ana"));
        mvc.perform(criar(sessao, corpoComNome(educacaoCom181Espacos)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Educação financeira"));

        assertThat(nomesDaListaPublica()).contains("Ana", "Educação financeira");
    }

    @Test
    @DisplayName("RF-09 / CA-15, RS-16: nome ausente ou nulo responde 400 com \"Informe o nome da categoria.\" ao criar e ao renomear")
    void criarERenomear_devemResponder400_quandoNomeAusente() throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long existente = inserirCategoria("Educação financeira", "educacaofinanceira");
        long categorias = contarCategorias();

        for (Object nome : new Object[] {AUSENTE, null}) {
            mvc.perform(criar(sessao, corpoComNome(nome)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.nome").value(MENSAGEM_SEM_NOME));
            mvc.perform(renomear(sessao, existente, corpoDeRenomeacao(nome, MOTIVO)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.nome").value(MENSAGEM_SEM_NOME));
        }

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(nomeNoBanco(existente)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    static Stream<Arguments> requisicoesSemCorpoOuMalformadas() {
        return Stream.of(
                Arguments.of("POST /api/categorias", null),
                Arguments.of("POST /api/categorias", "{\"nome\": "),
                Arguments.of("PUT /api/categorias/{id}", null),
                Arguments.of("PUT /api/categorias/{id}", "{\"nome\": \"Finanças pessoais\", \"motivo\": "),
                Arguments.of("POST /api/categorias/{id}/remocao", null),
                Arguments.of("POST /api/categorias/{id}/remocao", "{\"motivo\": "));
    }

    @ParameterizedTest(name = "{0} com corpo {1}")
    @MethodSource("requisicoesSemCorpoOuMalformadas")
    @DisplayName("RS-23, RS-49: requisição sem corpo ou com corpo malformado responde 400 no formato padrão, sem campos, e nada muda")
    void escrita_deveResponder400SemCampos_quandoSemCorpoOuMalformado(String operacao, String corpo) throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long existente = inserirCategoria("Educação financeira", "educacaofinanceira");
        long categorias = contarCategorias();
        String[] partes = operacao.split(" ");
        MockHttpServletRequestBuilder pedido = (partes[0].equals("PUT") ? put(partes[1], existente) : post(partes[1], existente))
                .cookie(sessao).with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON);
        if (corpo != null) {
            pedido.content(corpo);
        }

        mvc.perform(pedido)
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos").doesNotExist());

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(nomeNoBanco(existente)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    // ---------- atualizar (UC-29) ----------

    @Test
    @DisplayName("RF-09 / CA-5: renomear responde 200 com o nome novo, e a oportunidade vinculada passa a exibi-lo")
    void renomear_deveResponder200EMudarONomeDaOportunidade() throws Exception {
        long id = inserirCategoria("Renda e ocupação", "rendaeocupacao");
        inserirOportunidade(id, false);

        mvc.perform(renomear(sessaoDoAdmin(), id, corpoDeRenomeacao("Trabalho e renda", MOTIVO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.nome").value("Trabalho e renda"));

        assertThat(jdbc.queryForObject("SELECT c.nome FROM oportunidade o JOIN categoria c ON c.id = o.categoria_id "
                + "WHERE o.categoria_id = ?", String.class, id)).isEqualTo("Trabalho e renda");
        assertThat(registros(id)).singleElement()
                .satisfies(registro -> assertThat(registro.get("acao")).isEqualTo("RENOMEADA"));
    }

    @Test
    @DisplayName("RF-09 / CA-18: mudar só maiúsculas renomeia e registra; o nome normalizado idêntico responde 200 sem gravar; sem motivo, 400")
    void renomear_deveTratarMaiusculasENomeIdentico() throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long minuscula = inserirCategoria("educação financeira", "educacaofinanceira");
        long financas = inserirCategoria("Finanças pessoais", "financaspessoais");

        mvc.perform(renomear(sessao, minuscula, corpoDeRenomeacao("Educação financeira", "Corrige a letra maiúscula.")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Educação financeira"));
        assertThat(nomeNoBanco(minuscula)).isEqualTo("Educação financeira");
        assertThat(chaveNoBanco(minuscula)).isEqualTo("educacaofinanceira");
        assertThat(registros(minuscula)).singleElement().satisfies(registro -> {
            assertThat(registro.get("acao")).isEqualTo("RENOMEADA");
            assertThat(registro.get("nome_anterior")).isEqualTo("educação financeira");
            assertThat(registro.get("nome_novo")).isEqualTo("Educação financeira");
        });

        for (String identico : List.of("Finanças pessoais", " Finanças  pessoais ")) {
            mvc.perform(renomear(sessao, financas, corpoDeRenomeacao(identico, MOTIVO)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value(financas))
                    .andExpect(jsonPath("$.nome").value("Finanças pessoais"));
        }
        mvc.perform(renomear(sessao, financas, corpoDeRenomeacao("Finanças pessoais", AUSENTE)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.motivo").value(MENSAGEM_SEM_MOTIVO));

        assertThat(nomeNoBanco(financas)).isEqualTo("Finanças pessoais");
        assertThat(registros(financas)).isEmpty();
    }

    @Test
    @DisplayName("RF-09 / CA-2, CA-14: renomear para o nome de outra categoria responde 409 e nada muda")
    void renomear_deveResponder409_quandoOutraCategoriaTemONome() throws Exception {
        long id = inserirCategoria("Educação financeira", "educacaofinanceira");

        mvc.perform(renomear(sessaoDoAdmin(), id, corpoDeRenomeacao("EMPREENDEDORISMO", MOTIVO)))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(jaExiste("Empreendedorismo")));

        assertThat(nomeNoBanco(id)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RF-09 / CA-9, CA-17: renomear ou remover categoria que não existe, com corpo válido, responde 404 e nada é registrado")
    void renomearERemover_devemResponder404_quandoCategoriaNaoExiste() throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long categorias = contarCategorias();

        mvc.perform(renomear(sessao, ID_INEXISTENTE, corpoDeRenomeacao("Trabalho e renda", MOTIVO)))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        mvc.perform(remover(sessao, ID_INEXISTENTE, corpoDeRemocao(MOTIVO)))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(contarRegistros()).isZero();
    }

    // ---------- RF-09 / CA-19: nome repetido pela chave ----------

    static Stream<String> grafiasDeInclusaoDigital() {
        return Stream.of("InclusaoDigital", "inclusao-digital", "INCLUSÃO DIGITAL!", "Inclusão.Digital",
                "Inclusão digital 2", "Inclusão Digital 2026", "inclusao digital");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("grafiasDeInclusaoDigital")
    @DisplayName("RF-09 / CA-19: nome que só difere em acentos, maiúsculas, dígitos, espaços ou pontuação responde 409 com o nome da categoria que já existe")
    void criarERenomear_devemResponder409ComONomeGravado_quandoChaveJaExiste(String grafia) throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long outra = inserirCategoria("Educação financeira", "educacaofinanceira");
        long categorias = contarCategorias();

        mvc.perform(criar(sessao, corpoComNome(grafia)))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(jaExiste("Inclusão digital")));
        mvc.perform(renomear(sessao, outra, corpoDeRenomeacao(grafia, MOTIVO)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(jaExiste("Inclusão digital")));

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(nomeNoBanco(outra)).isEqualTo("Educação financeira");
        assertThat(nomeNoBanco(idDe("Inclusão digital"))).isEqualTo("Inclusão digital");
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RF-09 / CA-19: renomear a própria categoria para \"InclusaoDigital\" responde 200 e registra RENOMEADA")
    void renomear_deveResponder200_quandoAChaveEDaPropriaCategoria() throws Exception {
        long inclusao = idDe("Inclusão digital");

        mvc.perform(renomear(sessaoDoAdmin(), inclusao, corpoDeRenomeacao("InclusaoDigital", MOTIVO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(inclusao))
                .andExpect(jsonPath("$.nome").value("InclusaoDigital"));

        assertThat(nomeNoBanco(inclusao)).isEqualTo("InclusaoDigital");
        assertThat(chaveNoBanco(inclusao)).isEqualTo("inclusaodigital");
        assertThat(registros(inclusao)).singleElement().satisfies(registro -> {
            assertThat(registro.get("acao")).isEqualTo("RENOMEADA");
            assertThat(registro.get("nome_anterior")).isEqualTo("Inclusão digital");
            assertThat(registro.get("nome_novo")).isEqualTo("InclusaoDigital");
        });
    }

    @Test
    @DisplayName("RF-09 / CA-19: com Educação gravada, Educação financeira é aceita")
    void criar_deveAceitarNomeQueContemOutro_quandoAChaveEOutra() throws Exception {
        inserirCategoria("Educação", "educacao");

        long id = idDaResposta(mvc.perform(criar(sessaoDoAdmin(), corpoComNome("Educação financeira")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Educação financeira"))
                .andReturn());

        // a regra compara chaves inteiras, não procura um nome dentro do outro
        assertThat(chaveNoBanco(id)).isEqualTo("educacaofinanceira");
        assertThat(nomesDaListaPublica()).contains("Educação", "Educação financeira");
    }

    static Stream<Arguments> categoriasIniciaisEmOutraGrafia() {
        return Stream.of(
                Arguments.of("Documentação e cidadania", "documentacaoecidadania", "documentacao e cidadania!"),
                Arguments.of("Orientação jurídica", "orientacaojuridica", "Orientacao.Juridica"),
                Arguments.of("Qualificação profissional", "qualificacaoprofissional", "QUALIFICAÇÃO PROFISSIONAL 2"),
                Arguments.of("Inclusão digital", "inclusaodigital", "InclusaoDigital"),
                Arguments.of("Empreendedorismo", "empreendedorismo", "empreendedorismo 2026"),
                Arguments.of("Emprego e renda", "empregoerenda", "emprego-e-renda"));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("categoriasIniciaisEmOutraGrafia")
    @DisplayName("RF-09 / CA-19: as seis categorias iniciais têm a chave do nome")
    void categoriasIniciais_devemTerAChaveDoNome(String nome, String chave, String outraGrafia) throws Exception {
        assertThat(chaveNoBanco(idDe(nome))).isEqualTo(chave);
        long categorias = contarCategorias();

        mvc.perform(criar(sessaoDoAdmin(), corpoComNome(outraGrafia)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(jaExiste(nome)));

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(contarRegistros()).isZero();
    }

    // ---------- motivo (RS-49) ----------

    static Stream<Arguments> motivosInvalidos() {
        Stream.Builder<Arguments> casos = Stream.builder();
        Object[][] motivos = {
                {"ausente", AUSENTE, MENSAGEM_SEM_MOTIVO},
                {"null", null, MENSAGEM_SEM_MOTIVO},
                {"vazio", "", MENSAGEM_SEM_MOTIVO},
                {"só espaços", "   ", MENSAGEM_SEM_MOTIVO},
                {"7 caracteres", "Mudança", MENSAGEM_TAMANHO_MOTIVO},
                {"9 caracteres", "123456789", MENSAGEM_TAMANHO_MOTIVO},
                {"501 caracteres", "Q".repeat(501), MENSAGEM_TAMANHO_MOTIVO},
                {"10 letras e 491 espaços", "Nomeclaros" + " ".repeat(491), MENSAGEM_TAMANHO_MOTIVO},
                {"490 espaços e um motivo de 16", " ".repeat(490) + "Nome mais claro.", MENSAGEM_TAMANHO_MOTIVO}};
        for (String operacao : List.of("PUT /api/categorias/{id}", "POST /api/categorias/{id}/remocao")) {
            for (Object[] motivo : motivos) {
                casos.add(Arguments.of(operacao, motivo[0], motivo[1], motivo[2]));
            }
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0}, motivo {1}")
    @MethodSource("motivosInvalidos")
    @DisplayName("RS-49, RS-16: renomear ou remover sem motivo válido responde 400 e nada muda (RF-09 / CA-11)")
    void renomearERemover_devemResponder400_quandoMotivoInvalido(String operacao, String caso, Object motivo, String mensagem)
            throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long id = inserirCategoria("Educação financeira", "educacaofinanceira");
        MockHttpServletRequestBuilder pedido = operacao.startsWith("PUT")
                ? renomear(sessao, id, corpoDeRenomeacao("Finanças pessoais", motivo))
                : remover(sessao, id, corpoDeRemocao(motivo));

        mvc.perform(pedido)
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.motivo").value(mensagem));

        assertThat(nomeNoBanco(id)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RF-09 / CA-11, RS-49: motivo com 10 e com 500 caracteres é aceito e gravado como veio, sem aparar")
    void renomearERemover_devemAceitarMotivoNosLimites() throws Exception {
        Cookie sessao = sessaoDoAdmin();
        long id = inserirCategoria("Educação financeira", "educacaofinanceira");
        String dezComEspacos = " Mudança  ";
        String quinhentos = "Q".repeat(500);

        mvc.perform(renomear(sessao, id, corpoDeRenomeacao("Finanças pessoais", dezComEspacos)))
                .andExpect(status().isOk());
        mvc.perform(remover(sessao, id, corpoDeRemocao(quinhentos)))
                .andExpect(status().isNoContent());

        assertThat(registros(id)).extracting(registro -> registro.get("motivo")).containsExactly(dezComEspacos, quinhentos);
        assertThat(nomeNoBanco(id)).isNull();
    }

    // ---------- remover (UC-30) ----------

    @Test
    @DisplayName("RF-09 / CA-6: remover categoria sem oportunidades responde 204 e ela some da lista")
    void remover_deveResponder204ESumirDaLista() throws Exception {
        long id = inserirCategoria("Educação financeira", "educacaofinanceira");

        mvc.perform(remover(sessaoDoAdmin(), id, corpoDeRemocao("Tema já coberto por Empreendedorismo.")))
                .andExpect(status().isNoContent());

        assertThat(nomeNoBanco(id)).isNull();
        assertThat(nomesDaListaPublica()).doesNotContain("Educação financeira");
        assertThat(registros(id)).singleElement()
                .satisfies(registro -> assertThat(registro.get("acao")).isEqualTo("REMOVIDA"));
    }

    @ParameterizedTest(name = "oportunidade removida: {0}")
    @ValueSource(booleans = {false, true})
    @DisplayName("RF-09 / CA-7: remover categoria com oportunidade vinculada, mesmo removida, responde 409 e a categoria continua")
    void remover_deveResponder409_quandoHaOportunidadeVinculada(boolean removida) throws Exception {
        long id = inserirCategoria("Educação financeira", "educacaofinanceira");
        inserirOportunidade(id, removida);

        mvc.perform(remover(sessaoDoAdmin(), id, corpoDeRemocao(MOTIVO)))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MENSAGEM_EM_USO));

        assertThat(nomeNoBanco(id)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RS-49: não existe remoção sem motivo: DELETE em /api/categorias/{id} responde 405 e nada muda")
    void delete_deveResponder405ENadaMudar() throws Exception {
        long id = inserirCategoria("Educação financeira", "educacaofinanceira");

        mvc.perform(delete("/api/categorias/{id}", id).cookie(sessaoDoAdmin()).with(comTokenCsrf()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MENSAGEM_405));

        assertThat(nomeNoBanco(id)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    // ---------- histórico (RS-49) ----------

    @Test
    @DisplayName("RS-49: criar, renomear e remover deixam três registros, e os anteriores não mudam (RF-09 / CA-10)")
    void criarRenomearERemover_devemDeixarTresRegistros() throws Exception {
        long carla = inserirUsuario("Carla Mendes", "carla.admin@exemplo.com", "ADMIN");
        Cookie sessao = sessaoDe(carla);

        LocalDateTime criadaEm = LocalDateTime.now(relogio);
        long id = idDaResposta(mvc.perform(criar(sessao, corpoComNome("Educação financeira")))
                .andExpect(status().isCreated()).andReturn());
        relogio.avancar(Duration.ofMinutes(5));
        LocalDateTime renomeadaEm = LocalDateTime.now(relogio);
        mvc.perform(renomear(sessao, id, corpoDeRenomeacao("Finanças pessoais", "Nome mais claro para quem procura.")))
                .andExpect(status().isOk());
        List<Map<String, Object>> antesDaRemocao = registros(id);
        relogio.avancar(Duration.ofMinutes(5));
        LocalDateTime removidaEm = LocalDateTime.now(relogio);
        mvc.perform(remover(sessao, id, corpoDeRemocao("Tema já coberto por Empreendedorismo.")))
                .andExpect(status().isNoContent());

        List<Map<String, Object>> historico = registros(id);
        assertThat(historico).hasSize(3);
        assertThat(historico).extracting(registro -> registro.get("acao")).containsExactly("CRIADA", "RENOMEADA", "REMOVIDA");
        assertThat(historico).extracting(registro -> ((Number) registro.get("autor_id")).longValue())
                .containsOnly(carla);
        assertThat(historico).extracting(registro -> registro.get("nome_anterior"))
                .containsExactly(null, "Educação financeira", "Finanças pessoais");
        assertThat(historico).extracting(registro -> registro.get("nome_novo"))
                .containsExactly("Educação financeira", "Finanças pessoais", null);
        assertThat(historico).extracting(registro -> registro.get("motivo"))
                .containsExactly(null, "Nome mais claro para quem procura.", "Tema já coberto por Empreendedorismo.");
        assertThat((LocalDateTime) historico.get(0).get("decidido_em")).isCloseTo(criadaEm, within(1, ChronoUnit.SECONDS));
        assertThat((LocalDateTime) historico.get(1).get("decidido_em")).isCloseTo(renomeadaEm, within(1, ChronoUnit.SECONDS));
        assertThat((LocalDateTime) historico.get(2).get("decidido_em")).isCloseTo(removidaEm, within(1, ChronoUnit.SECONDS));
        assertThat(historico.subList(0, 2)).isEqualTo(antesDaRemocao);
    }

    @Test
    @DisplayName("RS-49, RS-12: o registro grava o ADMIN da sessão e o relógio do servidor, mesmo com autor, data, ação e nome anterior no corpo")
    void registro_deveIgnorarCamposDeControleDoCorpo() throws Exception {
        long admin = inserirUsuario("Carla Mendes", "carla.admin@exemplo.com", "ADMIN");
        long outro = inserirUsuario("Pessoa Fictícia", "outra.pessoa@exemplo.com", "CIDADAO");
        Cookie sessao = sessaoDe(admin);
        long existente = inserirCategoria("Educação financeira", "educacaofinanceira");

        Map<String, Object> renomeacao = corpoDeRenomeacao("Finanças pessoais", MOTIVO);
        renomeacao.put("autorId", outro);
        renomeacao.put("decididoEm", "2020-01-01T08:00:00");
        renomeacao.put("acao", "CRIADA");
        renomeacao.put("nomeAnterior", "Outro nome qualquer");
        renomeacao.put("id", ID_INEXISTENTE);
        mvc.perform(renomear(sessao, existente, renomeacao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(existente));

        assertThat(registros(existente)).singleElement().satisfies(registro -> {
            assertThat(((Number) registro.get("autor_id")).longValue()).isEqualTo(admin);
            assertThat((LocalDateTime) registro.get("decidido_em"))
                    .isCloseTo(LocalDateTime.now(relogio), within(1, ChronoUnit.SECONDS));
            assertThat(registro.get("acao")).isEqualTo("RENOMEADA");
            assertThat(registro.get("nome_anterior")).isEqualTo("Educação financeira");
        });

        Map<String, Object> criacao = corpoComNome("Educação para o trabalho");
        criacao.put("motivo", "Motivo que a criação não usa.");
        criacao.put("autorId", outro);
        long criada = idDaResposta(mvc.perform(criar(sessao, criacao)).andExpect(status().isCreated()).andReturn());

        assertThat(registros(criada)).singleElement().satisfies(registro -> {
            assertThat(registro.get("acao")).isEqualTo("CRIADA");
            assertThat(registro.get("motivo")).isNull();
            assertThat(((Number) registro.get("autor_id")).longValue()).isEqualTo(admin);
        });
    }

    @Test
    @DisplayName("RS-49, RS-22: as respostas de categoria não trazem autor, motivo nem histórico")
    void respostas_naoDevemTrazerAutorMotivoNemHistorico() throws Exception {
        Cookie sessao = sessaoDe(inserirUsuario("Administradora Reconhecível", "admin.reconhecivel@exemplo.com", "ADMIN"));
        String motivoReconhecivel = "Motivo-reconhecível-7Q2X para o teste.";
        long id = inserirCategoria("Educação financeira", "educacaofinanceira");

        String resposta = mvc.perform(renomear(sessao, id, corpoDeRenomeacao("Finanças pessoais", motivoReconhecivel)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        Map<String, Object> renomeada = JsonPath.read(resposta, "$");
        String lista = mvc.perform(get("/api/categorias"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        for (String corpo : List.of(resposta, lista)) {
            assertThat(corpo).doesNotContain(motivoReconhecivel, "Administradora Reconhecível", "admin.reconhecivel@exemplo.com");
        }
        assertThat(renomeada.keySet()).isEqualTo(Set.of("id", "nome"));
        assertThat(listaPublica()).allSatisfy(item -> assertThat(item.keySet()).isEqualTo(Set.of("id", "nome")));

        mvc.perform(remover(sessao, id, corpoDeRemocao(motivoReconhecivel)))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));
    }

    // ---------- perfil, sessão e CSRF (RS-06, RS-08, RS-09, RS-10) ----------

    static Stream<Arguments> quemNaoPodeMudarCategoria() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("POST /api/categorias", "PUT /api/categorias/{id}", "POST /api/categorias/{id}/remocao")) {
            casos.add(Arguments.of(operacao, "CIDADAO", 403));
            casos.add(Arguments.of(operacao, "ORGANIZACAO", 403));
            casos.add(Arguments.of(operacao, "sem sessão", 401));
            casos.add(Arguments.of(operacao, "ADMIN sem token CSRF", 403));
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0} com {1}: {2}")
    @MethodSource("quemNaoPodeMudarCategoria")
    @DisplayName("RS-49, RS-10, RS-08: quem não é ADMIN, ou não envia o token CSRF, não muda categoria nem deixa registro (RF-09 / CA-9, RS-09)")
    void escrita_deveSerRecusada_quandoNaoEAdminOuSemCsrf(String operacao, String quem, int esperado) throws Exception {
        long id = inserirCategoria("Educação financeira", "educacaofinanceira");
        long categorias = contarCategorias();
        MockHttpServletRequestBuilder pedido = switch (operacao) {
            case "POST /api/categorias" -> post("/api/categorias").content(json(corpoComNome("Finanças pessoais")));
            case "PUT /api/categorias/{id}" -> put("/api/categorias/{id}", id)
                    .content(json(corpoDeRenomeacao("Finanças pessoais", MOTIVO)));
            default -> post("/api/categorias/{id}/remocao", id).content(json(corpoDeRemocao(MOTIVO)));
        };
        pedido.contentType(MediaType.APPLICATION_JSON);
        switch (quem) {
            case "CIDADAO" -> pedido.cookie(sessaoDe(inserirUsuario("João Lima", "joao@exemplo.com", "CIDADAO"))).with(comTokenCsrf());
            case "ORGANIZACAO" -> {
                long responsavel = inserirUsuario("Maria Souza", "maria@exemplo.com", "ORGANIZACAO");
                inserirOrganizacao(responsavel, "APROVADA");
                pedido.cookie(sessaoDe(responsavel)).with(comTokenCsrf());
            }
            case "sem sessão" -> pedido.with(comTokenCsrf());
            default -> pedido.cookie(sessaoDoAdmin());
        }

        mvc.perform(pedido)
                .andExpect(status().is(esperado))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(nomeNoBanco(id)).isEqualTo("Educação financeira");
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RF-06 / CA-3: uma ORGANIZACAO aprovada tenta criar uma categoria, a API responde 403 e nada é criado")
    void criar_deveResponder403_quandoOrganizacaoAprovada() throws Exception {
        long responsavel = inserirUsuario("Maria Souza", "maria@exemplo.com", "ORGANIZACAO");
        inserirOrganizacao(responsavel, "APROVADA");
        long categorias = contarCategorias();

        mvc.perform(criar(sessaoDe(responsavel), corpoComNome("Educação financeira")))
                .andExpect(status().isForbidden());

        assertThat(contarCategorias()).isEqualTo(categorias);
        assertThat(contarRegistros()).isZero();
    }
}
