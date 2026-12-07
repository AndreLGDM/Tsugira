package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Named;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.TesteDeIntegracao;

/**
 * A rodada adversarial do RS-23 (Fase 7, F7-10, FV-1, FV-10): entrada hostil recebe a resposta da regra que a recusa,
 * sempre 4xx, e nunca 5xx. Cada operação com corpo parte de um corpo válido, com a sessão do perfil permitido e o token
 * CSRF, e troca um campo por vez; cada listagem paginada recebe page e size hostis. Só local e no CI, contra o
 * tsugira_test (ADR-046). Operação nova com corpo ou paginada entra nas listas abaixo no mesmo commit (Revisão do RS-23).
 */
class EntradaHostilTest extends TesteDeIntegracao {

    private static final String SENHA = "Tsugira#2026a";
    private static final String NBSP = " ";

    /** As 23 operações com corpo do RS-23, tiradas dos controllers em 2026-12-06. */
    static final List<String> OPERACOES_COM_CORPO = List.of(
            "POST /api/usuarios", "POST /api/organizacoes", "POST /api/auth/login", "POST /api/auth/senha/vazamento",
            "POST /api/auth/senha/pedido", "POST /api/auth/senha/redefinicao",
            "PUT /api/usuarios/eu", "PUT /api/usuarios/eu/senha", "POST /api/usuarios/eu/exclusao", "POST /api/usuarios/busca",
            "PUT /api/usuarios/{id}/situacao",
            "PUT /api/organizacoes/minha", "POST /api/organizacoes/{id}/aprovacao", "POST /api/organizacoes/{id}/rejeicao",
            "POST /api/categorias", "PUT /api/categorias/{id}", "POST /api/categorias/{id}/remocao",
            "POST /api/oportunidades", "PUT /api/oportunidades/{id}", "POST /api/oportunidades/{id}/remocao",
            "POST /api/inscricoes", "PUT /api/inscricoes/{id}", "PUT /api/inscricoes/{id}/status");

    /** Os campos de data (itens 1 a 3); nas outras operações só cabe o item 4. */
    private static final Map<String, List<String>> CAMPOS_DE_DATA = Map.of(
            "POST /api/usuarios", List.of("dataNascimento"),
            "POST /api/organizacoes", List.of("responsavel.dataNascimento"),
            "POST /api/oportunidades", List.of("inicio", "prazo"),
            "PUT /api/oportunidades/{id}", List.of("inicio", "prazo"));

    /** Os campos de texto obrigatórios de cada operação (item 4). */
    private static final Map<String, List<String>> TEXTOS_OBRIGATORIOS = Map.ofEntries(
            Map.entry("POST /api/usuarios", List.of("nome", "email", "senha")),
            Map.entry("POST /api/organizacoes", List.of("responsavel.nome", "responsavel.email", "responsavel.senha",
                    "organizacao.nome", "organizacao.descricao", "organizacao.cidade")),
            Map.entry("POST /api/auth/login", List.of("email", "senha")),
            Map.entry("POST /api/auth/senha/vazamento", List.of("senha")),
            Map.entry("POST /api/auth/senha/pedido", List.of("email")),
            Map.entry("POST /api/auth/senha/redefinicao", List.of("token", "senha")),
            Map.entry("PUT /api/usuarios/eu", List.of("nome")),
            Map.entry("PUT /api/usuarios/eu/senha", List.of("senhaAtual", "novaSenha")),
            Map.entry("POST /api/usuarios/eu/exclusao", List.of("senhaAtual")),
            // com ativo falso (desativar), o motivo é obrigatório (RF-25 / CA-8)
            Map.entry("PUT /api/usuarios/{id}/situacao", List.of("motivo")),
            Map.entry("PUT /api/organizacoes/minha", List.of("nome", "descricao", "cidade")),
            Map.entry("POST /api/organizacoes/{id}/aprovacao", List.of("observacao")),
            Map.entry("POST /api/organizacoes/{id}/rejeicao", List.of("motivo")),
            Map.entry("POST /api/categorias", List.of("nome")),
            Map.entry("PUT /api/categorias/{id}", List.of("nome", "motivo")),
            Map.entry("POST /api/categorias/{id}/remocao", List.of("motivo")),
            // presencial: cidade e local são obrigatórios (RF-11 / CA-7)
            Map.entry("POST /api/oportunidades", List.of("titulo", "descricao", "cidade", "local")),
            Map.entry("PUT /api/oportunidades/{id}", List.of("titulo", "descricao", "cidade", "local")),
            // a remoção pelo ADMIN exige o motivo (RS-50)
            Map.entry("POST /api/oportunidades/{id}/remocao", List.of("motivo")),
            Map.entry("PUT /api/inscricoes/{id}/status", List.of("status")));

    /** Operações sem texto obrigatório: o texto opcional só com U+00A0 entra, e só o "nunca 5xx" vale. */
    private static final Map<String, List<String>> TEXTOS_OPCIONAIS = Map.of(
            "POST /api/usuarios/busca", List.of("busca"),
            "POST /api/inscricoes", List.of("mensagem"),
            "PUT /api/inscricoes/{id}", List.of("mensagem"));

    /** As 6 listagens paginadas do RS-26. */
    static final List<String> LISTAGENS = List.of("GET /api/oportunidades", "GET /api/organizacoes/minha/oportunidades",
            "GET /api/inscricoes/minhas", "GET /api/inscricoes?oportunidadeId=", "GET /api/organizacoes",
            "POST /api/usuarios/busca");

    private static final Set<String> PUBLICAS = Set.of("POST /api/usuarios", "POST /api/organizacoes", "POST /api/auth/login",
            "POST /api/auth/senha/vazamento", "POST /api/auth/senha/pedido", "POST /api/auth/senha/redefinicao",
            "GET /api/oportunidades");
    private static final Set<String> DO_CIDADAO = Set.of("PUT /api/usuarios/eu", "PUT /api/usuarios/eu/senha",
            "POST /api/usuarios/eu/exclusao", "POST /api/inscricoes", "PUT /api/inscricoes/{id}", "GET /api/inscricoes/minhas");
    private static final Set<String> DA_ORGANIZACAO = Set.of("PUT /api/organizacoes/minha", "POST /api/oportunidades",
            "PUT /api/oportunidades/{id}", "PUT /api/inscricoes/{id}/status", "GET /api/organizacoes/minha/oportunidades",
            "GET /api/inscricoes?oportunidadeId=");

    private static final String[] DETALHES_INTERNOS = {"java.", "org.", "tools.jackson", "Exception", "SQL"};
    private static final List<String> TABELAS = List.of("usuario", "organizacao", "oportunidade", "inscricao", "categoria",
            "decisao_organizacao", "decisao_conferencia", "decisao_oportunidade", "decisao_categoria", "decisao_usuario",
            "redefinicao_senha");

    private enum Esperado {
        /** itens 1 e 2: 400 com o caminho do campo em campos. */
        CAMPO_400,
        /** item 3: 400 ou a resposta de sucesso, conforme a data lida cumpra as regras. */
        LIDA_PELAS_REGRAS,
        /** item 4: 4xx e nada criado nem alterado (FV-10); no pedido de redefinição, também a resposta única do RS-36. */
        VAZIO_RECUSADO,
        /** texto opcional e listagem com page fora do teto: só o "nunca 5xx". */
        NUNCA_5XX,
        /** page acima do teto: 400 em campos.page (RS-26). */
        PAGE_400
    }

    private long admin;
    private long cidadao;
    private long responsavel;
    private long pendente;
    private long categoria;
    private long oportunidade;
    private long outraOportunidade;
    private long inscricao;

    @BeforeEach
    void montarOsDadosDeCadaOperacao() {
        admin = gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", SENHA, "ADMIN");
        cidadao = gravarUsuario("Rita Alves", "rita@exemplo.com", SENHA, "CIDADAO");
        responsavel = gravarUsuario("Maria Souza", "maria@exemplo.com", SENHA, "ORGANIZACAO");
        long organizacao = gravarOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);
        long responsavelDaPendente = gravarUsuario("Joana Lima", "joana@exemplo.com", SENHA, "ORGANIZACAO");
        pendente = gravarOrganizacao(responsavelDaPendente, "Rede Aprender Junto", "PENDENTE", null);
        jdbc.update("INSERT INTO categoria (nome, chave) VALUES ('Rodas de leitura', 'rodasdeleitura')");
        categoria = jdbc.queryForObject("SELECT id FROM categoria WHERE chave = 'rodasdeleitura'", Long.class);
        oportunidade = gravarOportunidade(organizacao, "Curso gratuito de informática básica", "Inclusão digital",
                "MULHERES", "Recife");
        outraOportunidade = gravarOportunidade(organizacao, "Oficina de currículo e entrevista", "Emprego e renda",
                "MULHERES", "Recife");
        jdbc.update("INSERT INTO inscricao (usuario_id, oportunidade_id, mensagem, status, criado_em) "
                + "VALUES (?, ?, NULL, 'PENDENTE', NOW())", cidadao, oportunidade);
        inscricao = jdbc.queryForObject("SELECT MAX(id) FROM inscricao", Long.class);
    }

    // ---------- montagem dos pedidos ----------

    private Map<String, Object> corpoValido(String operacao) {
        LocalDate hoje = LocalDate.now(relogio);
        Map<String, Object> corpo = new LinkedHashMap<>();
        switch (operacao) {
            case "POST /api/usuarios" -> corpo.putAll(corpoDeCadastro("Ana Pereira", "ana@exemplo.com", SENHA, "1990-05-10"));
            case "POST /api/organizacoes" -> {
                corpo.put("responsavel", new LinkedHashMap<>(corpoDeCadastro("Ana Pereira", "ana@exemplo.com", SENHA, "1990-05-10")));
                Map<String, Object> organizacao = new LinkedHashMap<>();
                organizacao.put("nome", "Instituto Ponte Nova");
                organizacao.put("descricao", "Oficinas gratuitas de inclusão digital para adultos.");
                organizacao.put("cidade", "Recife");
                organizacao.put("uf", "PE");
                organizacao.put("link", "https://exemplo.org");
                corpo.put("organizacao", organizacao);
            }
            case "POST /api/auth/login" -> {
                corpo.put("email", "rita@exemplo.com");
                corpo.put("senha", SENHA);
            }
            case "POST /api/auth/senha/vazamento" -> corpo.put("senha", SENHA);
            case "POST /api/auth/senha/pedido" -> corpo.put("email", "ninguem@exemplo.com");
            case "POST /api/auth/senha/redefinicao" -> {
                // token com o tamanho certo, sem pedido: o corpo de partida já recebe o 400 do link (RS-37)
                corpo.put("token", "A".repeat(43));
                corpo.put("senha", "Tsugira#2026b");
            }
            case "PUT /api/usuarios/eu" -> corpo.put("nome", "Rita de Cássia Alves");
            case "PUT /api/usuarios/eu/senha" -> {
                corpo.put("senhaAtual", SENHA);
                corpo.put("novaSenha", "Tsugira#2026b");
            }
            case "POST /api/usuarios/eu/exclusao" -> corpo.put("senhaAtual", SENHA);
            case "POST /api/usuarios/busca" -> corpo.put("busca", "rita");
            case "PUT /api/usuarios/{id}/situacao" -> {
                corpo.put("ativo", false);
                corpo.put("motivo", "Conta usada para enviar propaganda.");
            }
            case "PUT /api/organizacoes/minha" -> {
                corpo.put("nome", "Coletivo Travessia");
                corpo.put("descricao", "Oficinas gratuitas de leitura e escrita para adultos.");
                corpo.put("cidade", "Recife");
                corpo.put("uf", "PE");
                corpo.put("link", "https://exemplo.org");
            }
            case "POST /api/organizacoes/{id}/aprovacao" -> {
                corpo.put("conferencias", List.of("CONTATO"));
                corpo.put("observacao", "Telefone e e-mail conferidos com a coordenadora.");
                corpo.put("versao", 0);
            }
            case "POST /api/organizacoes/{id}/rejeicao" -> corpo.put("motivo", "Atuação fora do escopo da plataforma.");
            case "POST /api/categorias" -> corpo.put("nome", "Mutirão de currículos");
            case "PUT /api/categorias/{id}" -> {
                corpo.put("nome", "Clubes de leitura");
                corpo.put("motivo", "Nome mais claro para quem busca.");
            }
            case "POST /api/categorias/{id}/remocao" -> corpo.put("motivo", "Categoria criada por engano.");
            case "POST /api/oportunidades", "PUT /api/oportunidades/{id}" -> {
                corpo.put("titulo", operacao.startsWith("POST") ? "Curso gratuito de planilhas" : "Curso gratuito de informática básica");
                corpo.put("descricao", "Aulas gratuitas de computador para quem nunca usou um, em grupos pequenos.");
                corpo.put("categoriaId", jdbc.queryForObject("SELECT id FROM categoria WHERE nome = 'Inclusão digital'", Long.class));
                corpo.put("publicoPrioritario", "MULHERES");
                corpo.put("modalidade", "PRESENCIAL");
                corpo.put("cidade", "Recife");
                corpo.put("uf", "PE");
                corpo.put("local", "Rua da Aurora, 100 — Boa Vista");
                corpo.put("inicio", hoje.plusDays(35).atTime(14, 0) + ":00");
                corpo.put("prazo", hoje.plusDays(30).toString());
                corpo.put("vagas", 30);
                corpo.put("link", null);
            }
            case "POST /api/oportunidades/{id}/remocao" -> corpo.put("motivo", "Oferece atendimento fora das regras do edital.");
            case "POST /api/inscricoes" -> {
                corpo.put("oportunidadeId", outraOportunidade);
                corpo.put("mensagem", "Tenho interesse e disponibilidade à tarde.");
            }
            case "PUT /api/inscricoes/{id}" -> corpo.put("mensagem", "Posso chegar mais cedo, se precisar.");
            case "PUT /api/inscricoes/{id}/status" -> corpo.put("status", "ACEITA");
            default -> throw new IllegalArgumentException(operacao);
        }
        return corpo;
    }

    private String caminho(String operacao) {
        String rota = operacao.substring(operacao.indexOf(' ') + 1);
        return switch (operacao) {
            case "PUT /api/usuarios/{id}/situacao" -> rota.replace("{id}", String.valueOf(cidadao));
            case "POST /api/organizacoes/{id}/aprovacao", "POST /api/organizacoes/{id}/rejeicao" ->
                rota.replace("{id}", String.valueOf(pendente));
            case "PUT /api/categorias/{id}", "POST /api/categorias/{id}/remocao" -> rota.replace("{id}", String.valueOf(categoria));
            case "PUT /api/oportunidades/{id}", "POST /api/oportunidades/{id}/remocao" ->
                rota.replace("{id}", String.valueOf(oportunidade));
            case "PUT /api/inscricoes/{id}", "PUT /api/inscricoes/{id}/status" -> rota.replace("{id}", String.valueOf(inscricao));
            case "GET /api/inscricoes?oportunidadeId=" -> rota + oportunidade;
            default -> rota;
        };
    }

    private MockHttpServletRequestBuilder pedido(String operacao) {
        MockHttpServletRequestBuilder pedido = request(HttpMethod.valueOf(operacao.substring(0, operacao.indexOf(' '))),
                caminho(operacao)).with(comTokenCsrf());
        if (!PUBLICAS.contains(operacao)) {
            long quem = DO_CIDADAO.contains(operacao) ? cidadao : DA_ORGANIZACAO.contains(operacao) ? responsavel : admin;
            pedido.cookie(sessaoPorToken(quem));
        }
        return pedido;
    }

    private MockHttpServletRequestBuilder comCorpo(String operacao, Map<String, Object> corpo) {
        return pedido(operacao).contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    @SuppressWarnings("unchecked")
    private static void trocar(Map<String, Object> corpo, String campo, Object valor) {
        int ponto = campo.indexOf('.');
        if (ponto < 0) {
            corpo.put(campo, valor);
        } else {
            trocar((Map<String, Object>) corpo.get(campo.substring(0, ponto)), campo.substring(ponto + 1), valor);
        }
    }

    /** O retrato das tabelas, para conferir que nada foi criado nem alterado. */
    private String retratoDoBanco() {
        StringBuilder retrato = new StringBuilder();
        TABELAS.forEach(tabela -> retrato.append(tabela).append(jdbc.queryForList("SELECT * FROM " + tabela + " ORDER BY 1")));
        return retrato.toString();
    }

    // ---------- os casos ----------

    static Stream<Arguments> entradasHostis() {
        List<Arguments> casos = new ArrayList<>();
        CAMPOS_DE_DATA.forEach((operacao, campos) -> campos.forEach(campo -> {
            String hora = "inicio".equals(campo) ? "T00:00" : "";
            for (String data : List.of("+999999999-12-31", "-999999999-01-01", "0999-12-31")) {
                casos.add(Arguments.of(operacao, campo, Named.of(data + hora, data + hora), Esperado.CAMPO_400));
            }
            for (String ilegivel : List.of("+1000000000-01-01", "2026-02-30", "31/12/2000")) {
                casos.add(Arguments.of(operacao, campo, Named.of(ilegivel + hora, ilegivel + hora), Esperado.CAMPO_400));
            }
            for (Object lido : List.<Object>of(0, 99999999999999L, -99999999999999L, List.of(2008, 12, 2),
                    List.of(999999999, 12, 31), List.of(2026, 2, 30), List.of())) {
                casos.add(Arguments.of(operacao, campo, Named.of(String.valueOf(lido), lido), Esperado.LIDA_PELAS_REGRAS));
            }
        }));
        TEXTOS_OBRIGATORIOS.forEach((operacao, campos) -> campos.forEach(campo -> {
            casos.add(Arguments.of(operacao, campo, Named.of("U+00A0", NBSP), Esperado.VAZIO_RECUSADO));
            casos.add(Arguments.of(operacao, campo, Named.of("U+00A0 x10", NBSP.repeat(10)), Esperado.VAZIO_RECUSADO));
        }));
        TEXTOS_OPCIONAIS.forEach((operacao, campos) -> campos.forEach(campo -> {
            casos.add(Arguments.of(operacao, campo, Named.of("U+00A0", NBSP), Esperado.NUNCA_5XX));
            casos.add(Arguments.of(operacao, campo, Named.of("U+00A0 x10", NBSP.repeat(10)), Esperado.NUNCA_5XX));
        }));
        for (String listagem : LISTAGENS) {
            casos.add(Arguments.of(listagem, "page", Named.of("2147483647", "2147483647"), Esperado.PAGE_400));
            casos.add(Arguments.of(listagem, "page", Named.of("42949673", "42949673"), Esperado.PAGE_400));
            for (String page : List.of("-1", "99999999999", "abc")) {
                casos.add(Arguments.of(listagem, "page", Named.of(page, page), Esperado.NUNCA_5XX));
            }
            for (String size : List.of("2147483647", "0")) {
                casos.add(Arguments.of(listagem, "size", Named.of(size, size), Esperado.NUNCA_5XX));
            }
        }
        return casos.stream();
    }

    @ParameterizedTest(name = "{0}, {1} = {2}")
    @MethodSource("entradasHostis")
    @DisplayName("RS-23: nenhuma entrada hostil gera 500")
    void entradaHostil_nuncaDeveGerar500(String operacao, String campo, Object valor, Esperado esperado) throws Exception {
        String antes = retratoDoBanco();
        MockHttpServletRequestBuilder pedido;
        if (LISTAGENS.contains(operacao) && ("page".equals(campo) || "size".equals(campo))) {
            pedido = operacao.startsWith("POST")
                    ? comCorpo(operacao, Map.of()).queryParam(campo, (String) valor)
                    : pedido(operacao).queryParam(campo, (String) valor);
        } else {
            Map<String, Object> corpo = corpoValido(operacao);
            trocar(corpo, campo, valor);
            pedido = comCorpo(operacao, corpo);
        }

        MvcResult resultado = mvc.perform(pedido).andReturn();

        int status = resultado.getResponse().getStatus();
        String corpo = resultado.getResponse().getContentAsString(StandardCharsets.UTF_8);
        // a falha diz a operação, o campo e o valor (a saída do Maven não mostra o nome do caso)
        String onde = operacao + ", " + campo + " = " + (valor instanceof String texto ? texto.replace(NBSP, "U+00A0 ") : json(valor))
                + " (" + status + " " + corpo + "): ";
        assertThat(status).as(onde + "status").isLessThan(500);
        if (status >= 400) {
            assertThat(resultado.getResponse().getContentType()).as(onde + "tipo do erro").startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            assertThat(corpo).as(onde + "corpo do erro").doesNotContain(DETALHES_INTERNOS);
            String enviado = valor instanceof String texto ? texto : json(valor);
            if (enviado.strip().length() >= 3) {
                assertThat(corpo).as(onde + "o valor enviado no corpo do erro").doesNotContain(enviado);
            }
        }
        switch (esperado) {
            case CAMPO_400 -> {
                assertThat(status).as(onde + "status").isEqualTo(400);
                assertThat(corpo).as(onde + "campos").contains("\"campos\"");
                Map<String, Object> campos = JsonPath.read(corpo, "$.campos");
                assertThat(campos).as(onde + "campos").containsKey(campo);
            }
            case LIDA_PELAS_REGRAS -> assertThat(status).as(onde + "status").satisfiesAnyOf(
                    s -> assertThat(s).isEqualTo(400), s -> assertThat(s).isBetween(200, 299));
            case VAZIO_RECUSADO -> {
                if ("POST /api/auth/senha/pedido".equals(operacao)) {
                    assertThat(status).as(onde + "status").isIn(400, 202);
                } else {
                    assertThat(status).as(onde + "status").isBetween(400, 499);
                }
                assertThat(retratoDoBanco()).as(onde + "nada criado nem alterado").isEqualTo(antes);
            }
            case PAGE_400 -> {
                assertThat(status).as(onde + "status").isEqualTo(400);
                assertThat(corpo).as(onde + "campos").contains("\"campos\"");
                Map<String, Object> campos = JsonPath.read(corpo, "$.campos");
                assertThat(campos).as(onde + "campos").containsExactly(Map.entry("page", "Valor inválido."));
            }
            case NUNCA_5XX -> {
                // já conferido acima
            }
        }
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("operacoesComCorpo")
    @DisplayName("RS-23: o corpo de partida de cada operação é aceito (controle da rodada hostil)")
    void corpoDePartida_deveSerAceito(String operacao) throws Exception {
        int status = mvc.perform(comCorpo(operacao, corpoValido(operacao))).andReturn().getResponse().getStatus();

        // a redefinição parte de um token sem pedido: o 400 do link é a resposta esperada do corpo de partida
        if ("POST /api/auth/senha/redefinicao".equals(operacao)) {
            assertThat(status).isEqualTo(400);
        } else {
            assertThat(status).as("o corpo de partida precisa ser aceito, para a troca de um campo ser o que a recusa")
                    .isBetween(200, 299);
        }
    }

    static Stream<String> operacoesComCorpo() {
        return OPERACOES_COM_CORPO.stream();
    }
}
