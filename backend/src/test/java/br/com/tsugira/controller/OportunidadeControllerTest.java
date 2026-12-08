package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import jakarta.servlet.http.Cookie;
import jakarta.validation.Validator;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.config.DemoInicializador;
import br.com.tsugira.repository.OportunidadeRepository;
import br.com.tsugira.repository.UsuarioRepository;
import br.com.tsugira.service.InscricaoService;
import br.com.tsugira.service.OportunidadeService;
import br.com.tsugira.service.OrganizacaoService;
import br.com.tsugira.service.TokenService;
import br.com.tsugira.service.UsuarioService;

/**
 * Endpoints de oportunidade (fatia 4), pela aplicação inteira, com a cadeia de segurança ativa e o
 * schema tsugira_test (UC-10, UC-11, UC-15 a UC-18; RF-11 a RF-18; RS-08 a RS-14, RS-16, RS-22, RS-23, RS-26, RS-48, RS-50;
 * busca ampliada: RS-18, RS-33, RS-56).
 * RF-13 / CA-8 (trava com inscrição aceita) entrou na fatia 5.
 */
class OportunidadeControllerTest extends TesteDeIntegracao {

    private static final long ID_INEXISTENTE = 999_999_999L;
    private static final DateTimeFormatter DATA_DA_TELA = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final String TITULO = "Curso gratuito de informática básica";
    private static final String DESCRICAO = "Aulas gratuitas de computador para quem nunca usou um, em grupos pequenos.";
    private static final String MOTIVO_DO_ADMIN = "Oferece atendimento de saúde, o que o edital não permite";
    private static final String MENSAGEM_405 = "Método não permitido para este recurso.";
    private static final String MENSAGEM_NAO_APROVADA = "Sua organização ainda não foi aprovada para publicar.";
    private static final String MENSAGEM_CATEGORIA_REMOVIDA = "A categoria escolhida foi removida. Escolha outra.";
    // cidade pela lista do IBGE (RF-11 / CA-11): a mensagem dos caracteres deixou de existir; vale a da lista
    private static final String MENSAGEM_CIDADE_FORA_DA_LISTA = "Escolha uma cidade da lista.";
    private static final String MENSAGEM_VAGAS = "O número de vagas não pode ser menor que o de inscrições aceitas.";
    private static final String MENSAGEM_TRAVA = "Esta oportunidade já tem inscrições aceitas: local, cidade, UF, início e modalidade não "
            + "podem mudar. Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga.";
    private static final String MENSAGEM_SEM_MOTIVO = "Informe o motivo.";
    private static final String MENSAGEM_TAMANHO_MOTIVO = "O motivo deve ter de 10 a 500 caracteres.";
    private static final String MENSAGEM_TEXTO_CURTO = "Digite pelo menos 2 letras ou apague o campo.";
    private static final String MENSAGEM_TEXTO_LONGO = "Use no máximo 80 letras.";
    private static final String VALOR_INVALIDO = "Valor inválido.";
    private static final String MENSAGEM_SEM_TITULO = "Informe o título.";
    private static final String MENSAGEM_SEM_DESCRICAO = "Informe a descrição.";
    private static final String ESPACO_QUE_NAO_QUEBRA = "\u00A0";
    /** Nomes que não podem aparecer em resposta de erro (RS-23). */
    private static final List<String> DETALHES_INTERNOS = List.of("trace", "exception", "java.", "org.", "SQL", "Exception",
            "PublicoPrioritario", "Long", "NumberFormat", "oportunidade.uk_", "fk_");

    @Autowired
    private TokenService tokenService;

    private LocalDate hoje;
    private long categoria;

    @BeforeEach
    void lerOHojeDoRelogio() {
        hoje = LocalDate.now(relogio);
        categoria = jdbc.queryForObject("SELECT id FROM categoria WHERE nome = 'Inclusão digital'", Long.class);
    }

    // ---------- montagem dos dados (fictícios) ----------

    private long inserirUsuario(String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Pessoa Fictícia', ?, ?, ?, ?, true, NOW())",
                email, "x".repeat(60), "ADMIN".equals(perfil) ? null : "1990-05-10", perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    private long inserirOrganizacao(long usuarioId, String nome, String status) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, ?, 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, ?, NULL, NOW())",
                usuarioId, nome, status);
        return jdbc.queryForObject("SELECT id FROM organizacao WHERE usuario_id = ?", Long.class, usuarioId);
    }

    private Cookie sessaoDe(long usuarioId) {
        return new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(usuarioId).getValue());
    }

    /** Responsável e organização; devolve o id do usuário. */
    private long responsavelDe(String email, String nomeDaOrganizacao, String status) {
        long usuario = inserirUsuario(email, "ORGANIZACAO");
        inserirOrganizacao(usuario, nomeDaOrganizacao, status);
        return usuario;
    }

    private long dona() {
        return responsavelDe("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
    }

    private long organizacaoDe(long usuarioId) {
        return jdbc.queryForObject("SELECT id FROM organizacao WHERE usuario_id = ?", Long.class, usuarioId);
    }

    /** Oportunidade gravada direto no banco, com as colunas da V3. */
    private long inserirOportunidade(long organizacaoId, String titulo, String chave, String cidade, LocalDate prazo,
            boolean removida, LocalDateTime criadaEm) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "VALUES (?, ?, ?, ?, 'MULHERES', 'PRESENCIAL', ?, 'PE', 'Rua da Aurora, 100', ?, 30, NULL, ?, ?, ?, ?)",
                organizacaoId, categoria, titulo, DESCRICAO, cidade, prazo, removida, prazo.plusDays(5).atTime(14, 0), criadaEm, chave);
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    private long oportunidadeDe(long usuarioId) {
        return inserirOportunidade(organizacaoDe(usuarioId), TITULO, "cursogratuitodeinformaticabasica", "Recife",
                hoje.plusDays(30), false, LocalDateTime.of(2026, 11, 20, 9, 0));
    }

    private void inscrever(String email, long oportunidadeId, String status) {
        long cidadao = inserirUsuario(email, "CIDADAO");
        jdbc.update("INSERT INTO inscricao (usuario_id, oportunidade_id, mensagem, status, criado_em) VALUES (?, ?, NULL, ?, NOW())",
                cidadao, oportunidadeId, status);
    }

    private Map<String, Object> corpoValido() {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("titulo", TITULO);
        corpo.put("descricao", DESCRICAO);
        corpo.put("categoriaId", categoria);
        corpo.put("publicoPrioritario", "PESSOAS_50_MAIS");
        corpo.put("modalidade", "PRESENCIAL");
        corpo.put("cidade", "Recife");
        corpo.put("uf", "PE");
        corpo.put("local", "Rua da Aurora, 100 — Boa Vista");
        corpo.put("inicio", hoje.plusDays(35).atTime(14, 0).toString() + ":00");
        corpo.put("prazo", hoje.plusDays(30).toString());
        corpo.put("vagas", 30);
        corpo.put("link", null);
        return corpo;
    }

    private Map<String, Object> corpoCom(String campo, Object valor) {
        Map<String, Object> corpo = corpoValido();
        corpo.put(campo, valor);
        return corpo;
    }

    private MockHttpServletRequestBuilder publicar(Cookie sessao, Map<String, Object> corpo) {
        return post("/api/oportunidades").cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder editar(Cookie sessao, long id, Map<String, Object> corpo) {
        return put("/api/oportunidades/{id}", id).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder remover(Cookie sessao, long id, String corpo) {
        MockHttpServletRequestBuilder pedido = post("/api/oportunidades/{id}/remocao", id).cookie(sessao).with(comTokenCsrf());
        return corpo == null ? pedido : pedido.contentType(MediaType.APPLICATION_JSON).content(corpo);
    }

    private static String corpoDeRemocao(String motivo) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("motivo", motivo);
        return json(corpo);
    }

    private long contarOportunidades() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM oportunidade", Long.class);
    }

    private long contarRegistros() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM decisao_oportunidade", Long.class);
    }

    private Map<String, Object> linha(long id) {
        return jdbc.queryForMap("SELECT * FROM oportunidade WHERE id = ?", id);
    }

    private static void semDetalheInterno(MvcResult resultado) throws Exception {
        String corpo = resultado.getResponse().getContentAsString();
        for (String proibido : DETALHES_INTERNOS) {
            assertThat(corpo).doesNotContain(proibido);
        }
    }

    // ---------- publicar (UC-15) ----------

    @Test
    @DisplayName("RF-11 / CA-1, RS-48: publicar responde 201 com Location e grava a oportunidade com criadaEm do relógio e sem editadaEm")
    void criar_deveResponder201ComLocationEGravar() throws Exception {
        long responsavel = dona();
        LocalDateTime agora = LocalDateTime.now(relogio).truncatedTo(ChronoUnit.SECONDS);

        MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel), corpoValido()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value(TITULO))
                .andExpect(jsonPath("$.organizacaoNome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$.categoriaNome").value("Inclusão digital"))
                .andExpect(jsonPath("$.publicoPrioritario").value("PESSOAS_50_MAIS"))
                .andExpect(jsonPath("$.modalidade").value("PRESENCIAL"))
                .andExpect(jsonPath("$.local").value("Rua da Aurora, 100 — Boa Vista"))
                .andExpect(jsonPath("$.vagas").value(30))
                .andExpect(jsonPath("$.aberta").value(true))
                .andExpect(jsonPath("$", not(hasKey("chaveTitulo"))))
                .andExpect(jsonPath("$", not(hasKey("removida"))))
                .andReturn();

        long id = ((Number) JsonPath.read(resultado.getResponse().getContentAsString(), "$.id")).longValue();
        assertThat(resultado.getResponse().getHeader("Location")).endsWith("/api/oportunidades/" + id);
        Map<String, Object> gravada = linha(id);
        assertThat(((Number) gravada.get("organizacao_id")).longValue()).isEqualTo(organizacaoDe(responsavel));
        assertThat(gravada.get("chave_titulo")).isEqualTo("cursogratuitodeinformaticabasica");
        assertThat(gravada.get("removida")).isEqualTo(false);
        assertThat((LocalDateTime) gravada.get("criada_em")).isCloseTo(agora, org.assertj.core.api.Assertions.within(2, ChronoUnit.SECONDS));
        assertThat(gravada.get("editada_em")).isNull();
    }

    @Test
    @DisplayName("RS-12: dona, removida, id e datas no corpo são ignorados: a oportunidade é da organização da sessão (RF-11 / CA-6)")
    void criar_deveIgnorarCamposDeControleDoCorpo() throws Exception {
        long responsavel = dona();
        long outraOrganizacao = organizacaoDe(responsavelDe("joana@exemplo.com", "Associação Nova Aurora", "APROVADA"));
        Map<String, Object> corpo = corpoValido();
        corpo.put("organizacaoId", outraOrganizacao);
        corpo.put("removida", true);
        corpo.put("id", 77);
        corpo.put("criadaEm", "2020-01-01T00:00:00");
        corpo.put("editadaEm", "2020-01-01T00:00:00");
        corpo.put("chaveTitulo", "outra");

        MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel), corpo)).andExpect(status().isCreated()).andReturn();

        long id = ((Number) JsonPath.read(resultado.getResponse().getContentAsString(), "$.id")).longValue();
        Map<String, Object> gravada = linha(id);
        assertThat(((Number) gravada.get("organizacao_id")).longValue()).isEqualTo(organizacaoDe(responsavel));
        assertThat(gravada.get("removida")).isEqualTo(false);
        assertThat(gravada.get("editada_em")).isNull();
        assertThat(gravada.get("chave_titulo")).isEqualTo("cursogratuitodeinformaticabasica");
        assertThat((LocalDateTime) gravada.get("criada_em")).isAfter(LocalDateTime.of(2021, 1, 1, 0, 0));
    }

    @Test
    @DisplayName("RS-16: título, cidade e local são gravados e devolvidos normalizados, e a descrição só perde os invisíveis (RF-11 / CA-10)")
    void criar_deveGravarTextosNormalizados() throws Exception {
        Map<String, Object> corpo = corpoValido();
        corpo.put("titulo", "  Curso gratuito de  informática​ básica ");
        corpo.put("cidade", " Santa Bárbara d’Oeste ");
        // cidade pela lista do IBGE: Santa Bárbara d'Oeste é de SP
        corpo.put("uf", "SP");
        corpo.put("local", "\tRua da Aurora,  100 — Boa Vista‮");
        corpo.put("descricao", "Aulas gratuitas de computador.\nTraga um docu​mento com foto.");

        MvcResult resultado = mvc.perform(publicar(sessaoDe(dona()), corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value(TITULO))
                .andExpect(jsonPath("$.cidade").value("Santa Bárbara d'Oeste"))
                .andExpect(jsonPath("$.local").value("Rua da Aurora, 100 — Boa Vista"))
                .andReturn();

        Map<String, Object> gravada = linha(((Number) JsonPath.read(resultado.getResponse().getContentAsString(), "$.id")).longValue());
        assertThat(gravada.get("titulo")).isEqualTo(TITULO);
        assertThat(gravada.get("cidade")).isEqualTo("Santa Bárbara d'Oeste");
        assertThat(gravada.get("descricao")).isEqualTo("Aulas gratuitas de computador.\nTraga um documento com foto.");
    }

    @Test
    @DisplayName("RF-11 / CA-7: com ONLINE, o local enviado é descartado e gravado nulo")
    void criar_deveDescartarLocal_quandoOnline() throws Exception {
        Map<String, Object> corpo = corpoCom("modalidade", "ONLINE");
        corpo.put("local", "abc");

        MvcResult resultado = mvc.perform(publicar(sessaoDe(dona()), corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.local").doesNotExist())
                .andReturn();

        assertThat(linha(((Number) JsonPath.read(resultado.getResponse().getContentAsString(), "$.id")).longValue()).get("local"))
                .isNull();
    }

    static Stream<Arguments> corposInvalidos() {
        return Stream.of(
                Arguments.of("título só com invisíveis", "titulo", "​​ ", "titulo", "Informe o título."),
                // RS-16 (security-reviewer, rodada 1 do /gate): os vazios e o sem letra de 03-seguranca.md
                Arguments.of("título só com U+00A0", "titulo", ESPACO_QUE_NAO_QUEBRA, "titulo", MENSAGEM_SEM_TITULO),
                Arguments.of("título com três U+3164", "titulo", "\u3164\u3164\u3164", "titulo", MENSAGEM_SEM_TITULO),
                Arguments.of("título só com U+202E", "titulo", "\u202E", "titulo", MENSAGEM_SEM_TITULO),
                Arguments.of("título só com hífens", "titulo", "-----", "titulo", "Escreva o título com pelo menos uma letra."),
                Arguments.of("título sem letra", "titulo", "12345", "titulo", "Escreva o título com pelo menos uma letra."),
                Arguments.of("título com 4 caracteres depois de normalizar", "titulo", "  Abcd  ", "titulo", null),
                Arguments.of("título bruto com 201 caracteres", "titulo", "a".repeat(201), "titulo", null),
                Arguments.of("cidade com número", "cidade", "Recife 2", "cidade", MENSAGEM_CIDADE_FORA_DA_LISTA),
                Arguments.of("cidade só com invisíveis", "cidade", "​", "cidade", "Informe a cidade."),
                Arguments.of("cidade bruta com 201 caracteres", "cidade", "a".repeat(201), "cidade", null),
                Arguments.of("presencial sem local", "local", null, "local", "Informe o endereço onde a oportunidade acontece."),
                Arguments.of("local só com espaços", "local", "     ", "local", "Informe o endereço onde a oportunidade acontece."),
                Arguments.of("local bruto com 401 caracteres", "local", "a".repeat(401), "local", null),
                Arguments.of("descrição curta depois de tirar os invisíveis", "descricao", "Oficina gratuita" + "​".repeat(10),
                        "descricao", null),
                Arguments.of("descrição bruta com 2001 caracteres", "descricao", "a".repeat(2001), "descricao", null),
                // code-review da rodada 1 do /gate: o U+00A0 passa no isBlank e enchia o mínimo de 20
                Arguments.of("descrição só com 20 U+00A0", "descricao", ESPACO_QUE_NAO_QUEBRA.repeat(20), "descricao",
                        MENSAGEM_SEM_DESCRICAO),
                Arguments.of("link com http", "link", "http://exemplo.org", "link",
                        "Endereços com http:// não são aceitos. Use um que comece com https://."),
                Arguments.of("vagas zero", "vagas", 0, "vagas", null),
                Arguments.of("público fora da lista", "publicoPrioritario", "XYZ", "publicoPrioritario", null),
                Arguments.of("sem início", "inicio", null, "inicio", "Informe a data e o horário de início."),
                Arguments.of("categoria inexistente", "categoriaId", ID_INEXISTENTE, "categoriaId", MENSAGEM_CATEGORIA_REMOVIDA));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("corposInvalidos")
    @DisplayName("RS-16: campo inválido, vazio depois de normalizado ou acima do teto bruto responde 400 com campos e nada é criado (RF-11 / CA-4, CA-5, CA-7, CA-10, CA-11, CA-14)")
    void criar_deveResponder400NoCampo_quandoInvalido(String caso, String campo, Object valor, String campoDoErro, String mensagem)
            throws Exception {
        long responsavel = dona();

        MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel), corpoCom(campo, valor)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos." + campoDoErro).exists())
                .andReturn();

        if (mensagem != null) {
            assertThat((String) JsonPath.read(resultado.getResponse().getContentAsString(), "$.campos." + campoDoErro))
                    .isEqualTo(mensagem);
        }
        assertThat(contarOportunidades()).isZero();
    }

    static Stream<Arguments> datasInvalidas() {
        return Stream.of(
                Arguments.of("prazo ontem", "prazo", -1, "O prazo deve ser hoje ou uma data futura."),
                Arguments.of("prazo depois do teto", "prazo", 1, "O prazo pode ser de até um ano a partir de hoje. Escolha uma data até %s."),
                Arguments.of("início antes de agora", "inicio", -1, "Essa data já passou. Escolha uma data e um horário a partir de agora."),
                Arguments.of("início depois do teto", "inicio", 1,
                        "O início pode ser em até um ano a partir de hoje. Escolha uma data até %s."));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("datasInvalidas")
    @DisplayName("RS-16, RS-34: prazo ou início no passado ou a mais de 1 ano no futuro responde 400 no campo e nada é criado (RF-11 / CA-3, CA-8, CA-12)")
    void criar_deveResponder400_quandoDataForaDoPermitido(String caso, String campo, int lado, String mensagem) throws Exception {
        LocalDate teto = hoje.plusYears(1);
        Object valor;
        if ("prazo".equals(campo)) {
            valor = (lado < 0 ? hoje.minusDays(1) : teto.plusDays(1)).toString();
        } else {
            valor = lado < 0 ? LocalDateTime.now(relogio).minusMinutes(5).truncatedTo(ChronoUnit.SECONDS).toString()
                    : teto.plusDays(1).atStartOfDay().toString() + ":00";
        }

        mvc.perform(publicar(sessaoDe(dona()), corpoCom(campo, valor)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos." + campo).value(String.format(mensagem, teto.format(DATA_DA_TELA))));

        assertThat(contarOportunidades()).isZero();
    }

    @Test
    @DisplayName("RF-11 / CA-12: o prazo de hoje mais 1 ano e o início no fim desse dia são aceitos")
    void criar_deveAceitarOsLimitesDoTeto() throws Exception {
        Map<String, Object> corpo = corpoValido();
        corpo.put("prazo", hoje.plusYears(1).toString());
        corpo.put("inicio", hoje.plusYears(1).atTime(23, 59).toString() + ":00");

        mvc.perform(publicar(sessaoDe(dona()), corpo)).andExpect(status().isCreated());
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"PENDENTE", "REJEITADA"})
    @DisplayName("RS-13: organização PENDENTE ou REJEITADA recebe 403 ao publicar e nada é criado (RF-11 / CA-2)")
    void criar_deveResponder403_quandoOrganizacaoNaoAprovada(String status) throws Exception {
        long responsavel = responsavelDe("maria@exemplo.com", "Coletivo Travessia", status);

        mvc.perform(publicar(sessaoDe(responsavel), corpoValido()))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MENSAGEM_NAO_APROVADA));

        assertThat(contarOportunidades()).isZero();
    }

    @Test
    @DisplayName("RS-16: título de mesma chave entre as disponíveis da mesma organização responde 409 com o título gravado (RF-11 / CA-13)")
    void criar_deveResponder409ComOTituloGravado_quandoChaveRepetida() throws Exception {
        long responsavel = dona();
        oportunidadeDe(responsavel);

        mvc.perform(publicar(sessaoDe(responsavel), corpoCom("titulo", "CURSO GRATUITO DE INFORMATICA BASICA!")))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Sua organização já tem a oportunidade \"" + TITULO
                        + "\". Mude o título ou edite a que já existe."));

        assertThat(contarOportunidades()).isEqualTo(1L);
    }

    @Test
    @DisplayName("RF-11 / CA-13: o título de outra organização, o da removida e o com outro número não contam")
    void criar_deveAceitar_quandoMesmaChaveEDeOutraOrganizacaoOuRemovida() throws Exception {
        long responsavel = dona();
        long outra = responsavelDe("joana@exemplo.com", "Associação Nova Aurora", "APROVADA");
        oportunidadeDe(outra);
        inserirOportunidade(organizacaoDe(responsavel), TITULO, "cursogratuitodeinformaticabasica", "Recife", hoje.plusDays(30),
                true, LocalDateTime.of(2026, 11, 20, 9, 0));

        mvc.perform(publicar(sessaoDe(responsavel), corpoValido())).andExpect(status().isCreated());
        mvc.perform(publicar(sessaoDe(responsavel), corpoCom("titulo", TITULO + " — turma 2"))).andExpect(status().isCreated());
    }

    // ---------- editar (UC-17) ----------

    @Test
    @DisplayName("RF-13 / CA-1, CA-7, RS-48: editar a própria oportunidade responde 200, grava os valores e editadaEm, e não muda criadaEm")
    void atualizar_deveResponder200EGravarEditadaEm() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        LocalDateTime criadaAntes = (LocalDateTime) linha(id).get("criada_em");
        Map<String, Object> corpo = corpoCom("vagas", 40);
        corpo.put("criadaEm", "2020-01-01T00:00:00");
        corpo.put("removida", true);

        mvc.perform(editar(sessaoDe(responsavel), id, corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.vagas").value(40));

        Map<String, Object> gravada = linha(id);
        assertThat(gravada.get("vagas")).isEqualTo(40);
        assertThat(gravada.get("criada_em")).isEqualTo(criadaAntes);
        assertThat(gravada.get("editada_em")).isNotNull();
        assertThat(gravada.get("removida")).isEqualTo(false);
    }

    @Test
    @DisplayName("RF-13, P-15: na edição, o início no passado é aceito")
    void atualizar_deveAceitarInicioNoPassado() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);

        mvc.perform(editar(sessaoDe(responsavel), id, corpoCom("inicio", hoje.minusDays(2).atTime(9, 0).toString() + ":00")))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("RS-11: responde 403 quando a oportunidade é de outra organização, e nada muda (RF-13 / CA-2)")
    void atualizar_deveResponder403_quandoOutraOrganizacao() throws Exception {
        long id = oportunidadeDe(dona());
        long intrusa = responsavelDe("joana@exemplo.com", "Associação Nova Aurora", "APROVADA");

        mvc.perform(editar(sessaoDe(intrusa), id, corpoCom("vagas", 40)))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(linha(id).get("vagas")).isEqualTo(30);
        assertThat(linha(id).get("editada_em")).isNull();
    }

    @Test
    @DisplayName("RS-13: organização dona rejeitada depois de publicar recebe 403 ao editar (RF-13 / CA-6)")
    void atualizar_deveResponder403_quandoDonaRejeitada() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        jdbc.update("UPDATE organizacao SET status = 'REJEITADA' WHERE usuario_id = ?", responsavel);

        mvc.perform(editar(sessaoDe(responsavel), id, corpoCom("vagas", 40))).andExpect(status().isForbidden());

        assertThat(linha(id).get("vagas")).isEqualTo(30);
    }

    @Test
    @DisplayName("RF-13 / CA-5: editar oportunidade removida ou inexistente responde 404")
    void atualizar_deveResponder404_quandoRemovidaOuInexistente() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", id);

        mvc.perform(editar(sessaoDe(responsavel), id, corpoValido()))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        mvc.perform(editar(sessaoDe(responsavel), ID_INEXISTENTE, corpoValido())).andExpect(status().isNotFound());
        // a mesma rota edita a oportunidade disponível: o 404 acima é da oportunidade, não da rota
        long disponivel = inserirOportunidade(organizacaoDe(responsavel), "Oficina de currículo", "oficinadecurriculo", "Recife",
                hoje.plusDays(30), false, LocalDateTime.of(2026, 11, 21, 9, 0));
        mvc.perform(editar(sessaoDe(responsavel), disponivel, corpoCom("titulo", "Oficina de currículo"))).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RF-13 / CA-4: reduzir as vagas abaixo das inscrições aceitas responde 409 e nada muda")
    void atualizar_deveResponder409_quandoVagasMenoresQueAceitas() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        inscrever("ana@exemplo.com", id, "ACEITA");
        inscrever("bia@exemplo.com", id, "ACEITA");
        inscrever("caio@exemplo.com", id, "PENDENTE");

        // local, início e modalidade como os gravados: com aceitas, mudá-los é a trava de RF-13 / CA-8 (fatia 5)
        Map<String, Object> umaVaga = corpoDaGravada();
        umaVaga.put("vagas", 1);
        mvc.perform(editar(sessaoDe(responsavel), id, umaVaga))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_VAGAS));
        assertThat(linha(id).get("vagas")).isEqualTo(30);
        assertThat(linha(id).get("editada_em")).isNull();

        Map<String, Object> duasVagas = corpoDaGravada();
        duasVagas.put("vagas", 2);
        mvc.perform(editar(sessaoDe(responsavel), id, duasVagas)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RF-11 / CA-13: editar para o título de outra oportunidade da organização responde 409; mudar só a grafia do próprio é aceito")
    void atualizar_deveConferirOTituloRepetido() throws Exception {
        long responsavel = dona();
        long propria = oportunidadeDe(responsavel);
        long outra = inserirOportunidade(organizacaoDe(responsavel), "Oficina de currículo", "oficinadecurriculo", "Recife",
                hoje.plusDays(30), false, LocalDateTime.of(2026, 11, 21, 9, 0));

        mvc.perform(editar(sessaoDe(responsavel), outra, corpoCom("titulo", "curso gratuito de informatica basica")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Sua organização já tem a oportunidade \"" + TITULO
                        + "\". Mude o título ou edite a que já existe."));
        assertThat(linha(outra).get("titulo")).isEqualTo("Oficina de currículo");

        mvc.perform(editar(sessaoDe(responsavel), propria, corpoCom("titulo", "Curso Gratuito de Informática Básica")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Curso Gratuito de Informática Básica"));
    }

    @Test
    @DisplayName("RF-13 / CA-3: editar com prazo no passado responde 400 em campos.prazo e nada muda")
    void atualizar_deveResponder400_quandoPrazoNoPassado() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);

        mvc.perform(editar(sessaoDe(responsavel), id, corpoCom("prazo", hoje.minusDays(1).toString())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.prazo").value("O prazo deve ser hoje ou uma data futura."));

        assertThat(linha(id).get("editada_em")).isNull();
    }

    // ---------- Fase 7: piso do início e datas fora da faixa do banco (RF-13 / CA-14, RS-16, RS-23, F7-2) ----------

    static Stream<Arguments> iniciosForaDaFaixaDoBanco() {
        return Stream.of("publicar", "editar").flatMap(operacao -> Stream.of("-999999999-01-01T00:00", "0001-01-01T00:00",
                "0999-12-31T23:59", "+999999999-12-31T23:59").map(inicio -> Arguments.of(operacao, inicio)));
    }

    @ParameterizedTest(name = "{0}, início {1}")
    @MethodSource("iniciosForaDaFaixaDoBanco")
    @DisplayName("RS-16, RS-23: início fora da faixa do banco responde 400 em inicio, nunca 500")
    void inicioForaDaFaixaDoBanco_deveResponder400EmInicio(String operacao, String inicio) throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        Object inicioGravado = linha(id).get("inicio");
        Map<String, Object> corpo = corpoCom("inicio", inicio);

        MvcResult resultado = mvc.perform("publicar".equals(operacao) ? publicar(sessaoDe(responsavel), corpo)
                : editar(sessaoDe(responsavel), id, corpo))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.inicio").exists())
                .andReturn();

        semDetalheInterno(resultado);
        assertThat(contarOportunidades()).isEqualTo(1);
        assertThat(linha(id).get("inicio")).isEqualTo(inicioGravado);
        assertThat(linha(id).get("editada_em")).isNull();
    }

    @Test
    @DisplayName("RF-13 / CA-14: o 400 do piso traz a data da publicação em dd/mm/aaaa")
    void atualizar_deveResponder400ComADataDaPublicacao_quandoInicioAntesDoDiaDaPublicacao() throws Exception {
        long responsavel = dona();
        // publicada em 2026-11-20 às 09:00 (oportunidadeDe)
        long id = oportunidadeDe(responsavel);

        mvc.perform(editar(sessaoDe(responsavel), id, corpoCom("inicio", "2026-11-19T23:59:00")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.inicio").value(
                        "O início não pode ser antes da publicação da oportunidade, em 20/11/2026. Escolha uma data a partir desse dia."));
        assertThat(linha(id).get("editada_em")).isNull();

        mvc.perform(editar(sessaoDe(responsavel), id, corpoCom("inicio", "2026-11-20T00:00:00")))
                .andExpect(status().isOk());
    }

    // ---------- trava com inscrição aceita (UC-17, fatia 5; RF-13 / CA-8, RS-48) ----------

    /** O corpo com local, início e modalidade iguais aos gravados por oportunidadeDe. */
    private Map<String, Object> corpoDaGravada() {
        Map<String, Object> corpo = corpoCom("local", "Rua da Aurora, 100");
        corpo.put("inicio", hoje.plusDays(35).atTime(14, 0).toString() + ":00");
        return corpo;
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"local", "cidade", "uf", "inicio", "modalidade"})
    @DisplayName("RS-48: com inscrição aceita, mudar local, cidade, UF, início ou modalidade responde 409 com a mensagem da trava e nada é gravado (RF-13 / CA-8)")
    void atualizar_deveResponder409_quandoHaAceitaEMudaLocalCidadeUfInicioOuModalidade(String campoTravado) throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        inscrever("ana@exemplo.com", id, "ACEITA");
        Map<String, Object> corpo = corpoDaGravada();
        corpo.put("vagas", 40);
        switch (campoTravado) {
            case "local" -> corpo.put("local", "Rua do Hospício, 200 — Boa Vista");
            case "cidade" -> corpo.put("cidade", "Olinda");
            case "uf" -> corpo.put("uf", "PB");
            case "inicio" -> corpo.put("inicio", hoje.plusDays(36).atTime(14, 0).toString() + ":00");
            default -> corpo.put("modalidade", "HIBRIDA");
        }
        Map<String, Object> antes = linha(id);

        mvc.perform(editar(sessaoDe(responsavel), id, corpo))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MENSAGEM_TRAVA));

        assertThat(linha(id)).isEqualTo(antes);
        assertThat(linha(id).get("editada_em")).isNull();

        // com os cinco como estavam, o resto muda (o local com espaços a mais é o mesmo local)
        Map<String, Object> semMudar = corpoDaGravada();
        semMudar.put("vagas", 40);
        semMudar.put("local", "  Rua da Aurora,   100 ");
        mvc.perform(editar(sessaoDe(responsavel), id, semMudar))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vagas").value(40));
    }

    @Test
    @DisplayName("RS-48: inscrição pendente ou recusada não trava a edição (RF-13 / CA-8)")
    void atualizar_deveResponder200_quandoSoHaPendentesERecusadas() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        inscrever("ana@exemplo.com", id, "PENDENTE");
        inscrever("bia@exemplo.com", id, "RECUSADA");
        Map<String, Object> corpo = corpoDaGravada();
        corpo.put("local", "Rua do Hospício, 200 — Boa Vista");
        corpo.put("inicio", hoje.plusDays(36).atTime(14, 0).toString() + ":00");
        corpo.put("modalidade", "HIBRIDA");

        mvc.perform(editar(sessaoDe(responsavel), id, corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.local").value("Rua do Hospício, 200 — Boa Vista"))
                .andExpect(jsonPath("$.modalidade").value("HIBRIDA"));

        Map<String, Object> gravada = linha(id);
        assertThat(gravada.get("local")).isEqualTo("Rua do Hospício, 200 — Boa Vista");
        assertThat(gravada.get("inicio")).isEqualTo(hoje.plusDays(36).atTime(14, 0));
        assertThat(gravada.get("modalidade")).isEqualTo("HIBRIDA");
        assertThat(gravada.get("editada_em")).isNotNull();
    }

    @Test
    @DisplayName("RS-22: o detalhe público não informa se a oportunidade tem inscrição aceita")
    void detalhar_naoDeveInformarInscricaoAceita() throws Exception {
        long id = oportunidadeDe(dona());
        String semInscricao = corpoDe(mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk()).andReturn());
        inscrever("ana@exemplo.com", id, "ACEITA");
        inscrever("bia@exemplo.com", id, "PENDENTE");

        String comAceita = corpoDe(mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk()).andReturn());

        assertThat(comAceita).isEqualTo(semInscricao);
        for (String campo : List.of("vagasPreenchidas", "inscricoes", "inscricaoAceita", "temInscricaoAceita", "aceitas")) {
            assertThat((List<?>) JsonPath.read(comAceita, "$.." + campo)).as(campo).isEmpty();
        }
    }

    // ---------- detalhe (UC-11) ----------

    @Test
    @DisplayName("RF-16 / CA-10, RS-48: o detalhe traz criadaEm e editadaEm, sem chave do título nem removida")
    void detalhar_deveTrazerAsDatasSemCamposInternos() throws Exception {
        long id = oportunidadeDe(dona());
        jdbc.update("UPDATE oportunidade SET editada_em = '2026-11-25 10:00:00' WHERE id = ?", id);

        mvc.perform(get("/api/oportunidades/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value(TITULO))
                .andExpect(jsonPath("$.criadaEm").value(org.hamcrest.Matchers.startsWith("2026-11-20T09:00")))
                .andExpect(jsonPath("$.editadaEm").value(org.hamcrest.Matchers.startsWith("2026-11-25T10:00")))
                .andExpect(jsonPath("$", not(hasKey("chaveTitulo"))))
                .andExpect(jsonPath("$", not(hasKey("removida"))));
    }

    @Test
    @DisplayName("RF-16 / CA-5, RS-14: o detalhe de oportunidade removida, de organização não aprovada ou inexistente responde 404")
    void detalhar_deveResponder404_quandoNaoDisponivel() throws Exception {
        long removida = oportunidadeDe(dona());
        jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", removida);
        long dePendente = oportunidadeDe(responsavelDe("joana@exemplo.com", "Associação Nova Aurora", "PENDENTE"));
        // a mesma rota mostra a disponível: o 404 abaixo é da oportunidade, não da rota
        long disponivel = inserirOportunidade(organizacaoDe(responsavelDe("rita@exemplo.com", "Rede Ponte Aberta", "APROVADA")),
                "Oficina de currículo", "oficinadecurriculo", "Recife", hoje.plusDays(30), false, LocalDateTime.of(2026, 11, 21, 9, 0));
        mvc.perform(get("/api/oportunidades/{id}", disponivel)).andExpect(status().isOk());

        for (long id : List.of(removida, dePendente, ID_INEXISTENTE)) {
            mvc.perform(get("/api/oportunidades/{id}", id))
                    .andExpect(status().isNotFound())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        }
    }

    @Test
    @DisplayName("RS-16, RS-23: o id que não é número responde 400 com campos.id, sem nome de tipo")
    void detalhar_deveResponder400_quandoIdNaoENumero() throws Exception {
        MvcResult resultado = mvc.perform(get("/api/oportunidades/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.id").value(VALOR_INVALIDO))
                .andReturn();

        semDetalheInterno(resultado);
    }

    // ---------- busca (UC-10; busca ampliada: RF-15, RS-09, RS-14, RS-16, RS-18, RS-23, RS-26, RS-33, RS-56) ----------

    @Test
    @DisplayName("RF-15 / CA-1, RS-14, RS-26: a busca pública traz só as disponíveis e abertas, por prazo, e ignora o sort do cliente")
    void buscar_deveTrazerSoDisponiveisAbertasPorPrazo() throws Exception {
        long organizacao = organizacaoDe(dona());
        long depois = inserirOportunidade(organizacao, "Oficina depois", "oficinadepois", "Recife", hoje.plusDays(10), false,
                LocalDateTime.of(2026, 11, 1, 9, 0));
        long antes = inserirOportunidade(organizacao, "Oficina antes", "oficinaantes", "Recife", hoje, false,
                LocalDateTime.of(2026, 11, 2, 9, 0));
        inserirOportunidade(organizacao, "Oficina encerrada", "oficinaencerrada", "Recife", hoje.minusDays(1), false,
                LocalDateTime.of(2026, 11, 3, 9, 0));
        inserirOportunidade(organizacao, "Oficina removida", "oficinaremovida", "Recife", hoje.plusDays(3), true,
                LocalDateTime.of(2026, 11, 4, 9, 0));

        mvc.perform(get("/api/oportunidades").param("sort", "titulo,desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[*].id").value(org.hamcrest.Matchers.contains((int) antes, (int) depois)))
                .andExpect(jsonPath("$.totalElementos").value(2))
                .andExpect(jsonPath("$.pagina").value(0))
                .andExpect(jsonPath("$.tamanho").value(20))
                .andExpect(jsonPath("$.totalPaginas").value(1));
    }

    static Stream<Arguments> filtrosInvalidos() {
        return Stream.of(
                Arguments.of("publicoPrioritario", "XYZ"),
                Arguments.of("categoriaId", "abc"));
    }

    @ParameterizedTest(name = "{0}={1}")
    @MethodSource("filtrosInvalidos")
    @DisplayName("RS-16, RS-23: parâmetro de consulta inválido responde 400 com campos, sem nome de classe nem de tipo (RF-15 / CA-7)")
    void consulta_deveResponder400ComCampos_quandoParametroInvalido(String parametro, String valor) throws Exception {
        MvcResult resultado = mvc.perform(get("/api/oportunidades").param(parametro, valor))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos." + parametro).value(VALOR_INVALIDO))
                .andReturn();

        semDetalheInterno(resultado);
    }

    private long o1;
    private long o2;
    private long o3;
    private int sequencia;

    /** Oportunidade aberta com descrição, categoria, público e cidade escolhidos. */
    private long inserirOportunidadeCom(long organizacaoId, String titulo, String descricao, String nomeDaCategoria,
            String publico, String cidade, String uf, LocalDate prazo) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "SELECT ?, id, ?, ?, ?, 'PRESENCIAL', ?, ?, 'Rua da Aurora, 100', ?, 30, NULL, false, ?, NOW(), ? "
                + "FROM categoria WHERE nome = ?",
                organizacaoId, titulo, descricao, publico, cidade, uf, prazo, prazo.plusDays(5).atTime(14, 0),
                titulo.toLowerCase().replaceAll("[^a-z0-9]", ""), nomeDaCategoria);
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    /** Como a de cima, com removida escolhida e a chave do título única (a mesma oportunidade repetida não colide). */
    private long inserirParaBusca(long organizacaoId, String titulo, String descricao, String nomeDaCategoria, String publico,
            String cidade, LocalDate prazo, boolean removida) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "SELECT ?, id, ?, ?, ?, 'PRESENCIAL', ?, 'PE', 'Rua da Aurora, 100', ?, 30, NULL, ?, ?, NOW(), ? "
                + "FROM categoria WHERE nome = ?",
                organizacaoId, titulo, descricao, publico, cidade, prazo, removida, prazo.plusDays(5).atTime(14, 0),
                "busca" + (++sequencia), nomeDaCategoria);
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    /**
     * O1 a O5 de RF-15 (02-requisitos.md), com o prazo contado de hoje: O1, O3 e O2, nessa ordem; O4 encerrada; O5 de
     * organização REJEITADA. A cidade do cadastro das organizações é sempre Recife, que a busca não procura.
     */
    private void dadosDoRf15() {
        long bairroUnido = organizacaoDe(responsavelDe("ana@exemplo.com", "Associação Bairro Unido", "APROVADA"));
        long travessia = organizacaoDe(dona());
        long ponte = organizacaoDe(responsavelDe("joana@exemplo.com", "Instituto Ponte", "REJEITADA"));
        o1 = inserirOportunidadeCom(bairroUnido, "Mutirão de emissão de documentos",
                "Emissão gratuita de RG, CPF e segunda via de certidão de nascimento.", "Documentação e cidadania", "GERAL",
                "São Paulo", "SP", hoje.plusDays(9));
        o2 = inserirOportunidadeCom(travessia, "Oficina de empreendedorismo para mulheres",
                "Como formalizar o seu negócio, com horário flexível.", "Empreendedorismo", "MULHERES", "Recife", "PE",
                hoje.plusDays(19));
        o3 = inserirOportunidadeCom(travessia, "Curso gratuito de informática básica", "Aulas de computador para iniciantes.",
                "Inclusão digital", "PESSOAS_50_MAIS", "Recife", "PE", hoje.plusDays(14));
        inserirOportunidadeCom(travessia, "Oficina de currículo", "Montagem de currículo e simulação de entrevista.",
                "Emprego e renda", "DESEMPREGADOS", "Recife", "PE", hoje.minusDays(1));
        inserirOportunidadeCom(ponte, "Plantão de orientação jurídica", "Atendimento com advogados voluntários.",
                "Orientação jurídica", "GERAL", "Recife", "PE", hoje.plusDays(17));
    }

    private void deveTrazer(MockHttpServletRequestBuilder pedido, long... ids) throws Exception {
        String corpo = corpoDe(mvc.perform(pedido).andExpect(status().isOk()).andReturn());
        List<Number> encontrados = JsonPath.read(corpo, "$.conteudo[*].id");
        assertThat(encontrados.stream().map(Number::longValue).toList())
                .containsExactlyElementsOf(Arrays.stream(ids).boxed().toList());
    }

    private static MockHttpServletRequestBuilder buscarTexto(String texto) {
        return get("/api/oportunidades").param("texto", texto);
    }

    private long categoriaChamada(String nome) {
        return jdbc.queryForObject("SELECT id FROM categoria WHERE nome = ?", Long.class, nome);
    }

    @Test
    @DisplayName("RF-15 / CA-2, CA-3: o texto acha pela cidade e pelo nome da organização, pelo começo da palavra e sem acento")
    void buscar_deveAcharPelaCidadeEPeloNomeDaOrganizacao() throws Exception {
        dadosDoRf15();

        deveTrazer(buscarTexto("recife"), o3, o2);
        deveTrazer(buscarTexto("rec"), o3, o2);
        deveTrazer(buscarTexto("travessia"), o3, o2);
        deveTrazer(buscarTexto("bairro"), o1);
        deveTrazer(buscarTexto("sao paulo"), o1);
        deveTrazer(buscarTexto("São Paulo SP"), o1);
        deveTrazer(buscarTexto("Paulo SP"), o1);
        // "horário", na descrição de O2, contém "rio" mas não começa por ele
        deveTrazer(buscarTexto("rio"));
    }

    @Test
    @DisplayName("RF-15 / CA-14: o texto acha no título, na descrição e no nome da categoria, na ordem do prazo")
    void buscar_deveAcharNoTituloNaDescricaoENoNomeDaCategoria() throws Exception {
        dadosDoRf15();

        deveTrazer(buscarTexto("oficina"), o2);
        deveTrazer(buscarTexto("INFORMATICA"), o3);
        deveTrazer(buscarTexto("certidao"), o1);
        deveTrazer(buscarTexto("gratuit"), o1, o3);
        deveTrazer(buscarTexto("empreendedorismo"), o2);
        deveTrazer(buscarTexto(" oficina "), o2);
        deveTrazer(buscarTexto("oficina."), o2);
    }

    @Test
    @DisplayName("RF-15 / CA-4, CA-14: o texto se combina por E com a categoria e o público")
    void buscar_deveCombinarOTextoComCategoriaEPublico() throws Exception {
        dadosDoRf15();
        String empreendedorismo = String.valueOf(categoriaChamada("Empreendedorismo"));

        deveTrazer(buscarTexto("Recife").param("categoriaId", empreendedorismo).param("publicoPrioritario", "MULHERES"), o2);
        deveTrazer(buscarTexto("oficina").param("publicoPrioritario", "MULHERES"), o2);
        deveTrazer(buscarTexto("oficina").param("categoriaId", String.valueOf(categoria)));
    }

    @Test
    @DisplayName("RF-15 / CA-14: sem o parâmetro texto, a busca traz o mesmo de antes")
    void buscar_deveTrazerOMesmoDeAntes_semTexto() throws Exception {
        dadosDoRf15();

        deveTrazer(get("/api/oportunidades"), o1, o3, o2);
    }

    // ---------- resumo da descrição no cartão (RF-15 / CA-22, RF-12 / CA-8) ----------

    /** "abcdefghi" repetido 20 vezes, separado por um espaço: 199 caracteres (RF-15 / CA-22). */
    private static final String DESCRICAO_DE_199 = String.join(" ", Collections.nCopies(20, "abcdefghi"));
    /** O resumo dela: "abcdefghi" repetido 14 vezes e "…", 140 caracteres. */
    private static final String RESUMO_DE_199 = String.join(" ", Collections.nCopies(14, "abcdefghi")) + (char) 0x2026;

    @Test
    @DisplayName("RF-15 / CA-22: a busca traz resumo e não traz descricao")
    void buscar_deveTrazerResumoESemDescricao() throws Exception {
        dadosDoRf15();
        long longa = inserirOportunidadeCom(organizacaoDe(responsavelDe("rita@exemplo.com", "Grupo Girassol", "APROVADA")),
                "Oficina de leitura", DESCRICAO_DE_199, "Inclusão digital", "GERAL", "Recife", "PE", hoje.plusDays(40));

        String corpo = corpoDe(mvc.perform(get("/api/oportunidades")).andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[*].id").value(org.hamcrest.Matchers.contains((int) o1, (int) o3, (int) o2,
                        (int) longa)))
                .andExpect(jsonPath("$.conteudo[0].resumo").value("Emissão gratuita de RG, CPF e segunda via de certidão de nascimento."))
                .andExpect(jsonPath("$.conteudo[1].resumo").value("Aulas de computador para iniciantes."))
                .andExpect(jsonPath("$.conteudo[3].resumo").value(RESUMO_DE_199))
                .andReturn());

        List<Object> descricoes = JsonPath.read(corpo, "$.conteudo[*].descricao");
        assertThat(descricoes).as("a descrição inteira só no detalhe (RF-16)").isEmpty();
        assertThat(corpo).doesNotContain(DESCRICAO_DE_199);
    }

    static Stream<Arguments> textosForaDoTamanho() {
        return Stream.of(
                Arguments.of("um caractere", "~", MENSAGEM_TEXTO_CURTO),
                Arguments.of("um caractere entre espaços", " ~ ", MENSAGEM_TEXTO_CURTO),
                Arguments.of("81 letras", "q".repeat(81), MENSAGEM_TEXTO_LONGO));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("textosForaDoTamanho")
    @DisplayName("RS-16, RS-23: texto da busca fora de 2 a 80 caracteres responde 400 em campos.texto, sem repetir o valor")
    void buscar_deveResponder400EmTexto_quandoForaDoTamanho(String caso, String texto, String mensagem) throws Exception {
        dadosDoRf15();

        MvcResult resultado = mvc.perform(buscarTexto(texto))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.texto").value(mensagem))
                .andReturn();

        assertThat(corpoDe(resultado)).doesNotContain(texto.strip());
        semDetalheInterno(resultado);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"", "   ", ESPACO_QUE_NAO_QUEBRA + " " + ESPACO_QUE_NAO_QUEBRA})
    @DisplayName("RF-15 / CA-14, RS-16: texto só de espaços ou vazio responde 400 em campos.texto")
    void buscar_deveResponder400EmTexto_quandoVazioOuSoEspacos(String texto) throws Exception {
        dadosDoRf15();

        mvc.perform(buscarTexto(texto))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.texto").value(MENSAGEM_TEXTO_CURTO));
    }

    @Test
    @DisplayName("RS-16, RS-23: texto de vários KB responde 400 sem repetir o valor")
    void buscar_deveResponder400SemRepetir_quandoTextoDeVariosKb() throws Exception {
        List<String> palavras = List.of("kzw", "qjx", "vyq", "zxk");
        StringBuilder texto = new StringBuilder();
        for (int i = 0; texto.length() < 4_000; i++) {
            texto.append(palavras.get(i % palavras.size())).append(i % 2 == 0 ? " " : ", ");
        }

        MvcResult resultado = mvc.perform(buscarTexto(texto.substring(0, 4_000)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.texto").value(MENSAGEM_TEXTO_LONGO))
                .andReturn();

        String corpo = corpoDe(resultado);
        assertThat(corpo).hasSizeLessThan(1_000);
        for (String palavra : palavras) {
            assertThat(corpo).doesNotContain(palavra);
        }
        semDetalheInterno(resultado);
    }

    @Test
    @DisplayName("RS-16: o texto da busca é contado depois de aparado")
    void buscar_deveContarOTextoDepoisDeAparado() throws Exception {
        dadosDoRf15();

        deveTrazer(buscarTexto("of"), o2);
        deveTrazer(buscarTexto("w".repeat(80)));
        deveTrazer(buscarTexto(" " + "w".repeat(80) + " "));
    }

    @Test
    @DisplayName("RS-16: a sexta palavra do texto é ignorada sem erro")
    void buscar_deveIgnorarASextaPalavra() throws Exception {
        dadosDoRf15();

        deveTrazer(buscarTexto("curso informática básica aulas computador Manaus"), o3);
        deveTrazer(buscarTexto("curso informática básica aulas computador Recife Manaus"), o3);
    }

    @Test
    @DisplayName("RS-16: o parâmetro cidade da busca é ignorado")
    void buscar_deveIgnorarOParametroCidade() throws Exception {
        dadosDoRf15();

        for (String cidade : List.of("R", "a".repeat(81), "Recife")) {
            deveTrazer(get("/api/oportunidades").param("cidade", cidade), o1, o3, o2);
        }
    }

    @Test
    @DisplayName("RF-15 / CA-14, RS-16: com o público também inválido, o 400 traz só campos.publicoPrioritario")
    void buscar_deveResponder400SoEmPublico_quandoPublicoETextoInvalidos() throws Exception {
        mvc.perform(buscarTexto("a").param("publicoPrioritario", "XYZ"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.publicoPrioritario").value(VALOR_INVALIDO))
                .andExpect(jsonPath("$.campos", not(hasKey("texto"))));
    }

    @ParameterizedTest(name = "RF-15 / CA-14, RS-18: no texto, {0} conta como texto e a lista vem vazia")
    @ValueSource(strings = {"%%", "__"})
    @DisplayName("RF-15 / CA-14, RS-18: no texto, %% e __ contam como texto e a lista vem vazia")
    void buscar_deveTratarCuringaDoTextoComoTexto(String texto) throws Exception {
        dadosDoRf15();

        deveTrazer(buscarTexto(texto));
    }

    @Test
    @DisplayName("RF-15 / CA-17: várias palavras, com ligação, intenção e sigla de UF")
    void buscar_deveCombinarVariasPalavrasSemLigacaoNemSigla() throws Exception {
        dadosDoRf15();

        deveTrazer(buscarTexto("Quero um curso gratuito de informática em Recife."), o3);
        deveTrazer(buscarTexto("oficina mulheres"), o2);
        deveTrazer(buscarTexto("oficina São Paulo"));
        deveTrazer(buscarTexto("Recife PE"), o3, o2);
        deveTrazer(buscarTexto("pessoas com 50 anos ou mais"), o3);
        deveTrazer(buscarTexto("curso informática básica aulas computador Recife Manaus"), o3);
        // a única palavra nunca é descartada: "para" está na descrição de O3 e no título de O2
        deveTrazer(buscarTexto("para"), o3, o2);
        // só palavras de ligação: o resultado da busca sem texto
        deveTrazer(buscarTexto("de para"), o1, o3, o2);
    }

    @Test
    @DisplayName("RF-15 / CA-16: rótulo e sinônimo acham pelo público e pela categoria")
    void buscar_deveAcharPeloRotuloEPeloSinonimo() throws Exception {
        dadosDoRf15();

        deveTrazer(buscarTexto("mulher"), o2);
        deveTrazer(buscarTexto("idosos"), o3);
        deveTrazer(buscarTexto("pessoas com 50 anos ou mais"), o3);
        deveTrazer(buscarTexto("empreender"), o2);
        deveTrazer(buscarTexto("celular"), o3);
        deveTrazer(buscarTexto("geral"), o1);
        // só disponível e aberta, qualquer que seja o campo que casou: O5 é de organização rejeitada e O4 está encerrada
        deveTrazer(buscarTexto("advogado"));
        deveTrazer(buscarTexto("desempregadas"));
        deveTrazer(buscarTexto("ponte"));

        // duas letras não casam por começo
        jdbc.update("UPDATE oportunidade SET publico_prioritario = 'MORADORES_DE_PERIFERIA' WHERE id = ?", o3);
        deveTrazer(buscarTexto("per"), o3);
        deveTrazer(buscarTexto("pe"));
    }

    @Test
    @DisplayName("RF-15 / CA-16: com a categoria renomeada, o sinônimo dela deixa de achar, sem erro, e o nome novo acha")
    void buscar_deveIgnorarOSinonimoDaCategoriaRenomeada() throws Exception {
        dadosDoRf15();
        deveTrazer(buscarTexto("celular"), o3);

        jdbc.update("UPDATE categoria SET nome = 'Mundo digital' WHERE nome = 'Inclusão digital'");

        deveTrazer(buscarTexto("celular"));
        deveTrazer(buscarTexto("mundo"), o3);
    }

    /**
     * O6 de RF-15 / CA-16 (Fase 6): disponível e aberta, com o público BAIXA_RENDA e nenhum termo de baixa renda ou de
     * benefício no título, na descrição, na cidade, na categoria nem no nome da organização.
     */
    private long dadosDoRf15ComO6() {
        dadosDoRf15();
        long girassol = organizacaoDe(responsavelDe("lucia@exemplo.com", "Rede Girassol", "APROVADA"));
        return inserirOportunidadeCom(girassol, "Oficina de costura criativa", "Aulas práticas com máquinas da associação.",
                "Qualificação profissional", "BAIXA_RENDA", "Olinda", "PE", hoje.plusDays(12));
    }

    private List<Long> idsDaBusca(String texto) throws Exception {
        String corpo = corpoDe(mvc.perform(buscarTexto(texto)).andExpect(status().isOk()).andReturn());
        List<Number> encontrados = JsonPath.read(corpo, "$.conteudo[*].id");
        return encontrados.stream().map(Number::longValue).toList();
    }

    @ParameterizedTest(name = "RF-15 / CA-16: \"{0}\" traz O6, de público baixa renda")
    @ValueSource(strings = {"baixa renda", "renda baixa", "sem renda", "pouca renda", "CadÚnico", "cad unico", "cadastro único",
            "Bolsa Família", "bolsa-familia", "BPC", "beneficio de prestacao continuada", "auxílio", "auxilios", "vulnerável",
            "vulneraveis", "vulnerabilidade", "vulnerabilidade social"})
    @DisplayName("RF-15 / CA-16: cada variação de baixa renda e de benefício traz O6 só pelo público BAIXA_RENDA")
    void buscar_deveTrazerO6_quandoVariacaoDeBaixaRendaOuBeneficio(String texto) throws Exception {
        long o6 = dadosDoRf15ComO6();

        assertThat(idsDaBusca(texto)).as("busca por \"%s\"", texto).contains(o6);
    }

    @ParameterizedTest(name = "RF-15 / CA-16: \"{0}\" não traz O6")
    @ValueSource(strings = {"pobre", "carente"})
    @DisplayName("RF-15 / CA-16: \"pobre\" e \"carente\" não trazem O6 (pergunta C)")
    void buscar_naoDeveTrazerO6_quandoTermoPejorativo(String texto) throws Exception {
        long o6 = dadosDoRf15ComO6();

        assertThat(idsDaBusca(texto)).doesNotContain(o6);
    }

    @Test
    @ExtendWith(OutputCaptureExtension.class)
    @DisplayName("RS-33: a busca pública não escreve o texto no log nem diz qual sinônimo casou")
    void buscar_naoDeveEscreverOTextoNoLogNemDizerOSinonimo(CapturedOutput saida) throws Exception {
        dadosDoRf15();
        String recusado = "k".repeat(81);

        String semTexto = corpoDe(mvc.perform(get("/api/oportunidades")).andExpect(status().isOk()).andReturn());
        String aceito = corpoDe(mvc.perform(buscarTexto("idosos")).andExpect(status().isOk()).andReturn());
        mvc.perform(buscarTexto(recusado)).andExpect(status().isBadRequest());

        List<Number> ids = JsonPath.read(aceito, "$.conteudo[*].id");
        assertThat(comoLong(ids)).containsExactly(o3);
        assertThat(aceito).doesNotContain("idosos");
        Map<String, Object> itemSemTexto = JsonPath.read(semTexto, "$.conteudo[0]");
        Map<String, Object> itemAceito = JsonPath.read(aceito, "$.conteudo[0]");
        assertThat(itemAceito.keySet()).isEqualTo(itemSemTexto.keySet());
        assertThat(saida.getAll()).doesNotContain("idosos", recusado);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"só pela cidade", "só pelo nome da categoria", "só pelo público, pelo rótulo de tela",
            "só por um sinônimo do dicionário", "só pelo nome da organização", "duas palavras em campos diferentes"})
    @DisplayName("RS-14, RS-18: a busca ampliada só traz oportunidade disponível e aberta, qualquer que seja o campo que casa")
    void buscar_deveTrazerSoDisponivelEAberta_qualquerQueSejaOCampo(String jeito) throws Exception {
        boolean pelaOrganizacao = jeito.contains("organização");
        long aprovada = organizacaoDe(responsavelDe("maria@exemplo.com", pelaOrganizacao ? "Rede Girassol" : "Coletivo Travessia",
                "APROVADA"));
        long pendente = organizacaoDe(responsavelDe("joana@exemplo.com",
                pelaOrganizacao ? "Rede Girassol Norte" : "Associação Nova Aurora", "PENDENTE"));
        long rejeitada = organizacaoDe(responsavelDe("rita@exemplo.com", pelaOrganizacao ? "Rede Girassol Sul" : "Rede Ponte Aberta",
                "REJEITADA"));
        String cidade = jeito.contains("cidade") || jeito.startsWith("duas") ? "Caruaru" : "Olinda";
        String nomeDaCategoria = jeito.contains("categoria") || jeito.contains("sinônimo") || jeito.startsWith("duas")
                ? "Qualificação profissional" : "Documentação e cidadania";
        String publico = jeito.contains("público") ? "MIGRANTES" : "GERAL";
        String texto = switch (jeito) {
            case "só pela cidade" -> "caruaru";
            case "só pelo nome da categoria" -> "qualificação";
            case "só pelo público, pelo rótulo de tela" -> "Pessoas migrantes";
            case "só por um sinônimo do dicionário" -> "costura";
            case "só pelo nome da organização" -> "girassol";
            default -> "caruaru costura";
        };

        long certa = inserirParaBusca(aprovada, "Encontro aberto", "Atividade em grupo.", nomeDaCategoria, publico, cidade,
                hoje.plusDays(5), false);
        inserirParaBusca(pendente, "Encontro aberto", "Atividade em grupo.", nomeDaCategoria, publico, cidade, hoje.plusDays(5),
                false);
        inserirParaBusca(rejeitada, "Encontro aberto", "Atividade em grupo.", nomeDaCategoria, publico, cidade, hoje.plusDays(5),
                false);
        inserirParaBusca(aprovada, "Encontro aberto", "Atividade em grupo.", nomeDaCategoria, publico, cidade, hoje.plusDays(5),
                true);
        inserirParaBusca(aprovada, "Encontro aberto", "Atividade em grupo.", nomeDaCategoria, publico, cidade, hoje.minusDays(1),
                false);

        deveTrazer(buscarTexto(texto), certa);
    }

    @Test
    @DisplayName("RS-26, RF-15 / CA-14: a busca com texto limita o tamanho a 50, ignora o sort do cliente e mantém a ordem do prazo")
    void buscar_comTexto_deveLimitarA50EIgnorarOSort() throws Exception {
        long organizacao = organizacaoDe(dona());
        List<Long> porPrazo = new ArrayList<>();
        for (int i = 0; i < 52; i++) {
            // o prazo cai a cada inserção: a ordem do prazo é a inversa da dos ids e da do título
            porPrazo.add(0, inserirOportunidadeCom(organizacao, "Oficina " + i, "Encontros semanais em grupo.", "Inclusão digital",
                    "GERAL", "Recife", "PE", hoje.plusDays(60 - i)));
        }
        inserirOportunidadeCom(organizacao, "Mutirão de documentos", "Encontros semanais em grupo.", "Inclusão digital", "GERAL",
                "Recife", "PE", hoje.plusDays(1));

        String corpo = corpoDe(mvc.perform(buscarTexto("oficina").param("size", "100").param("sort", "titulo,desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tamanho").value(50))
                .andExpect(jsonPath("$.totalElementos").value(52))
                .andExpect(jsonPath("$.totalPaginas").value(2))
                .andReturn());

        List<Number> ids = JsonPath.read(corpo, "$.conteudo[*].id");
        assertThat(ids.stream().map(Number::longValue).toList()).containsExactlyElementsOf(porPrazo.subList(0, 50));
    }

    // ---------- RF-15 / CA-18 e RS-56: os dados de demonstração ----------

    @Autowired
    private Validator validator;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private OrganizacaoService organizacaoService;

    @Autowired
    private OportunidadeService oportunidadeService;

    @Autowired
    private InscricaoService inscricaoService;

    /** A carga do UC-34, como a inicialização a faz com DEMO_ATIVA ligada, sobre o banco limpo deste teste. */
    private void carregarDemonstracao() throws Exception {
        String adminEmail = "admin.carga@exemplo.com";
        gravarUsuario("Administração Fictícia", adminEmail, "Adm1n#Carga2026", "ADMIN");
        new DemoInicializador(validator, usuarioRepository, usuarioService, organizacaoService, oportunidadeService,
                inscricaoService, relogio, true, "Demo#Tsugira2026", adminEmail).run(new DefaultApplicationArguments());
    }

    private List<String> titulosDaBusca(String texto) throws Exception {
        return JsonPath.read(corpoDe(mvc.perform(buscarTexto(texto)).andExpect(status().isOk()).andReturn()), "$.conteudo[*].titulo");
    }

    @Test
    @DisplayName("RF-15 / CA-18: curso, internet, Salvador, mulheres e informática em Recife acham oportunidade nos dados de demonstração")
    void buscar_deveAcharAsPalavrasDeExemploNosDadosDeDemonstracao() throws Exception {
        carregarDemonstracao();

        assertThat(titulosDaBusca("curso")).contains("Costura e geração de renda para mulheres");
        assertThat(titulosDaBusca("internet")).contains("Informática básica para adultos", "Segurança na internet e golpes digitais");
        assertThat(titulosDaBusca("Salvador")).contains("Costura e geração de renda para mulheres",
                "Orientação para primeiro emprego formal");
        assertThat(titulosDaBusca("mulheres")).contains("Costura e geração de renda para mulheres",
                "Orientação para primeiro emprego formal");
        assertThat(titulosDaBusca("informática em Recife")).contains("Informática básica para adultos");
    }

    @Test
    @DisplayName("RS-56: EMAILS_DA_DEMONSTRACAO é a lista das contas que a carga de demonstração grava")
    void emailsDaDemonstracao_devemSerOsDaCarga() throws Exception {
        carregarDemonstracao();

        List<String> gravados = jdbc.queryForList("SELECT email FROM usuario WHERE perfil <> 'ADMIN'", String.class);
        assertThat(DemoInicializador.EMAILS_DA_DEMONSTRACAO).containsExactlyInAnyOrderElementsOf(gravados);
    }

    /** Um e-mail da lista da carga; a lista vazia já é a falha do RS-56. */
    private static String umEmailDaDemonstracao() {
        assertThat(DemoInicializador.EMAILS_DA_DEMONSTRACAO).as("DemoInicializador.EMAILS_DA_DEMONSTRACAO").isNotEmpty();
        return DemoInicializador.EMAILS_DA_DEMONSTRACAO.stream().sorted().findFirst().orElseThrow();
    }

    private long responsavelDaDemonstracao() {
        return responsavelDe(umEmailDaDemonstracao(), "Casa Fictícia de Demonstração", "APROVADA");
    }

    private static Object demonstracaoNaBusca(String corpo, long id) {
        List<Object> valores = JsonPath.read(corpo, "$.conteudo[?(@.id == " + id + ")].demonstracao");
        assertThat(valores).as("oportunidade %d na busca", id).hasSize(1);
        return valores.get(0);
    }

    private String corpoDaBusca(MockHttpServletRequestBuilder pedido) throws Exception {
        return corpoDe(mvc.perform(pedido).andExpect(status().isOk()).andReturn());
    }

    private static long idDoCorpo(MvcResult resultado) throws Exception {
        return ((Number) JsonPath.read(corpoDe(resultado), "$.id")).longValue();
    }

    @Test
    @DisplayName("RS-56: a busca e o detalhe marcam a oportunidade de demonstração com DEMO_ATIVA desligada")
    void demonstracao_deveMarcarABuscaEODetalhe_comDemoAtivaDesligada() throws Exception {
        long daDemonstracao = oportunidadeDe(responsavelDaDemonstracao());
        long comum = inserirOportunidade(organizacaoDe(dona()), "Oficina de leitura", "oficinadeleitura", "Recife",
                hoje.plusDays(40), false, LocalDateTime.of(2026, 11, 20, 9, 0));

        String busca = corpoDaBusca(get("/api/oportunidades"));
        assertThat(demonstracaoNaBusca(busca, daDemonstracao)).isEqualTo(true);
        assertThat(demonstracaoNaBusca(busca, comum)).isEqualTo(false);
        mvc.perform(get("/api/oportunidades/{id}", daDemonstracao)).andExpect(status().isOk())
                .andExpect(jsonPath("$.demonstracao").value(true));
        mvc.perform(get("/api/oportunidades/{id}", comum)).andExpect(status().isOk())
                .andExpect(jsonPath("$.demonstracao").value(false));
        // a linha de site de teste continua seguindo DEMO_ATIVA, que está desligada nos testes
        mvc.perform(get("/api/indicadores")).andExpect(status().isOk()).andExpect(jsonPath("$.demonstracao").value(false));
    }

    @Test
    @DisplayName("RS-56: a oportunidade publicada depois pela conta de demonstração também sai marcada")
    void demonstracao_deveMarcarAOportunidadePublicadaDepois() throws Exception {
        long responsavel = responsavelDaDemonstracao();

        long publicada = idDoCorpo(mvc.perform(publicar(sessaoDe(responsavel), corpoValido()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.demonstracao").value(true))
                .andReturn());

        assertThat(demonstracaoNaBusca(corpoDaBusca(get("/api/oportunidades")), publicada)).isEqualTo(true);
        mvc.perform(get("/api/oportunidades/{id}", publicada)).andExpect(jsonPath("$.demonstracao").value(true));
    }

    @Test
    @DisplayName("RS-12, RS-56: demonstracao no corpo de criar e de editar oportunidade é ignorado")
    void demonstracao_doCorpoDeveSerIgnorada() throws Exception {
        long comum = dona();
        Map<String, Object> corpo = corpoValido();
        corpo.put("demonstracao", true);
        long daComum = idDoCorpo(mvc.perform(publicar(sessaoDe(comum), corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.demonstracao").value(false))
                .andReturn());
        Map<String, Object> edicao = corpoCom("vagas", 40);
        edicao.put("demonstracao", true);
        mvc.perform(editar(sessaoDe(comum), daComum, edicao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.demonstracao").value(false));

        Map<String, Object> corpoDaDemonstracao = corpoCom("titulo", "Oficina de costura para iniciantes");
        corpoDaDemonstracao.put("demonstracao", false);
        long daDemonstracao = idDoCorpo(mvc.perform(publicar(sessaoDe(responsavelDaDemonstracao()), corpoDaDemonstracao))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.demonstracao").value(true))
                .andReturn());

        for (MockHttpServletRequestBuilder pedido : List.of(get("/api/oportunidades"),
                get("/api/oportunidades").param("demonstracao", "false"), get("/api/oportunidades").param("demonstracao", "true"))) {
            String busca = corpoDaBusca(pedido);
            assertThat(demonstracaoNaBusca(busca, daComum)).isEqualTo(false);
            assertThat(demonstracaoNaBusca(busca, daDemonstracao)).isEqualTo(true);
        }
    }

    @Test
    @DisplayName("RS-22, RS-56: a marca de demonstração não traz nada do responsável")
    void demonstracao_naoDeveTrazerNadaDoResponsavel() throws Exception {
        long id = oportunidadeDe(responsavelDaDemonstracao());
        String email = umEmailDaDemonstracao();

        String busca = corpoDaBusca(get("/api/oportunidades"));
        String detalhe = corpoDaBusca(get("/api/oportunidades/{id}", id));

        for (String corpo : List.of(busca, detalhe)) {
            assertThat(corpo).contains("\"demonstracao\":true");
            assertThat(corpo).doesNotContain(email, "example.com", "Pessoa Fictícia", "usuario", "responsavel", "email",
                    "EMAILS_DA_DEMONSTRACAO");
        }
    }

    // ---------- remover (UC-18; RS-50) ----------

    static Stream<Arguments> corposDaDona() {
        return Stream.of(Arguments.of("sem corpo", null), Arguments.of("corpo vazio", "{}"),
                Arguments.of("com motivo, ignorado", corpoDeRemocao("Não vamos mais oferecer esta turma.")));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("corposDaDona")
    @DisplayName("RS-50: a dona remove com 204 e fica o registro com perfil ORGANIZACAO, sem motivo; a oportunidade some da busca e do detalhe (RF-14 / CA-1, CA-6)")
    void remover_pelaDona_deveResponder204ERegistrar(String caso, String corpo) throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);

        mvc.perform(remover(sessaoDe(responsavel), id, corpo))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));

        assertThat(linha(id).get("removida")).isEqualTo(true);
        Map<String, Object> registro = jdbc.queryForMap("SELECT * FROM decisao_oportunidade WHERE oportunidade_id = ?", id);
        assertThat(registro.get("acao")).isEqualTo("REMOVIDA");
        assertThat(((Number) registro.get("autor_id")).longValue()).isEqualTo(responsavel);
        assertThat(registro.get("autor_perfil")).isEqualTo("ORGANIZACAO");
        assertThat(registro.get("titulo")).isEqualTo(TITULO);
        assertThat(registro.get("motivo")).isNull();
        assertThat(registro.get("decidido_em")).isNotNull();
        mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isNotFound());
        mvc.perform(get("/api/oportunidades")).andExpect(jsonPath("$.totalElementos").value(0));
    }

    @Test
    @DisplayName("RS-50: o ADMIN remove com motivo, responde 204 e fica o registro com perfil ADMIN e o motivo como veio (RF-18 / CA-1, CA-3)")
    void remover_peloAdmin_deveResponder204ERegistrarComMotivo() throws Exception {
        long id = oportunidadeDe(dona());
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");

        mvc.perform(remover(sessaoDe(admin), id, corpoDeRemocao("  " + MOTIVO_DO_ADMIN + "  "))).andExpect(status().isNoContent());

        Map<String, Object> registro = jdbc.queryForMap("SELECT * FROM decisao_oportunidade WHERE oportunidade_id = ?", id);
        assertThat(((Number) registro.get("autor_id")).longValue()).isEqualTo(admin);
        assertThat(registro.get("autor_perfil")).isEqualTo("ADMIN");
        assertThat(registro.get("motivo")).isEqualTo("  " + MOTIVO_DO_ADMIN + "  ");
        assertThat(linha(id).get("removida")).isEqualTo(true);
    }

    static Stream<Arguments> motivosInvalidosDoAdmin() {
        return Stream.of(
                Arguments.of("sem corpo", null, MENSAGEM_SEM_MOTIVO),
                Arguments.of("corpo vazio", "{}", MENSAGEM_SEM_MOTIVO),
                Arguments.of("motivo nulo", corpoDeRemocao(null), MENSAGEM_SEM_MOTIVO),
                Arguments.of("motivo vazio", corpoDeRemocao(""), MENSAGEM_SEM_MOTIVO),
                Arguments.of("motivo só de espaços", corpoDeRemocao("           "), MENSAGEM_SEM_MOTIVO),
                // code-review da rodada 1 do /gate: o U+00A0 passa no isBlank e enchia o mínimo de 10
                Arguments.of("motivo só com 10 U+00A0", corpoDeRemocao(ESPACO_QUE_NAO_QUEBRA.repeat(10)), MENSAGEM_SEM_MOTIVO),
                Arguments.of("10 letras e 491 espaços (501 no valor bruto)", corpoDeRemocao("abcdefghij" + " ".repeat(491)),
                        MENSAGEM_TAMANHO_MOTIVO),
                Arguments.of("motivo com 9 caracteres", corpoDeRemocao("123456789"), MENSAGEM_TAMANHO_MOTIVO),
                Arguments.of("motivo com 501 caracteres", corpoDeRemocao("a".repeat(501)), MENSAGEM_TAMANHO_MOTIVO));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("motivosInvalidosDoAdmin")
    @DisplayName("RS-50: o ADMIN sem motivo válido recebe 400 em campos.motivo, e nada é removido nem registrado (RF-18 / CA-3)")
    void remover_peloAdmin_deveResponder400_quandoMotivoInvalido(String caso, String corpo, String mensagem) throws Exception {
        long id = oportunidadeDe(dona());

        mvc.perform(remover(sessaoDe(inserirUsuario("carla.admin@exemplo.com", "ADMIN")), id, corpo))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.motivo").value(mensagem));

        assertThat(linha(id).get("removida")).isEqualTo(false);
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RS-16, RS-50: motivo com mais de 500 caracteres responde 400 também para a dona, e nada muda")
    void remover_pelaDona_deveResponder400_quandoMotivoAcimaDoTeto() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);

        mvc.perform(remover(sessaoDe(responsavel), id, corpoDeRemocao("a".repeat(501))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.motivo").value(MENSAGEM_TAMANHO_MOTIVO));

        assertThat(linha(id).get("removida")).isEqualTo(false);
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RS-23: corpo de remoção que não é JSON válido responde 400 no formato padrão, sem campos")
    void remover_deveResponder400SemCampos_quandoJsonMalformado() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);

        MvcResult resultado = mvc.perform(remover(sessaoDe(responsavel), id, "{\"motivo\": "))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos").doesNotExist())
                .andReturn();

        semDetalheInterno(resultado);
        assertThat(linha(id).get("removida")).isEqualTo(false);
    }

    @Test
    @DisplayName("RS-11, RS-50: organização que não é a dona recebe 403, a oportunidade continua disponível e nada é registrado (RF-14 / CA-3)")
    void remover_deveResponder403_quandoOutraOrganizacao() throws Exception {
        long id = oportunidadeDe(dona());
        long intrusa = responsavelDe("joana@exemplo.com", "Associação Nova Aurora", "APROVADA");

        mvc.perform(remover(sessaoDe(intrusa), id, null))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(linha(id).get("removida")).isEqualTo(false);
        assertThat(contarRegistros()).isZero();
        mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk());
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"PENDENTE", "REJEITADA"})
    @DisplayName("RS-13, P-8: a dona remove em qualquer status")
    void remover_pelaDona_deveResponder204_emQualquerStatus(String status) throws Exception {
        long responsavel = responsavelDe("maria@exemplo.com", "Coletivo Travessia", status);
        long id = oportunidadeDe(responsavel);

        mvc.perform(remover(sessaoDe(responsavel), id, null)).andExpect(status().isNoContent());

        assertThat(linha(id).get("removida")).isEqualTo(true);
    }

    @Test
    @DisplayName("RS-50: remover oportunidade já removida ou inexistente responde 404, também para o ADMIN com motivo válido, e não deixa registro (RF-14 / CA-5, RF-18 / CA-5)")
    void remover_deveResponder404_quandoRemovidaOuInexistente() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", id);
        Cookie admin = sessaoDe(inserirUsuario("carla.admin@exemplo.com", "ADMIN"));

        mvc.perform(remover(sessaoDe(responsavel), id, null)).andExpect(status().isNotFound());
        mvc.perform(remover(admin, id, corpoDeRemocao(MOTIVO_DO_ADMIN))).andExpect(status().isNotFound());
        mvc.perform(remover(admin, ID_INEXISTENTE, corpoDeRemocao(MOTIVO_DO_ADMIN)))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        assertThat(contarRegistros()).isZero();

        // a mesma rota remove a disponível: o 404 acima é da oportunidade, não da rota
        long disponivel = inserirOportunidade(organizacaoDe(responsavel), "Oficina de currículo", "oficinadecurriculo", "Recife",
                hoje.plusDays(30), false, LocalDateTime.of(2026, 11, 21, 9, 0));
        mvc.perform(remover(admin, disponivel, corpoDeRemocao(MOTIVO_DO_ADMIN))).andExpect(status().isNoContent());
        assertThat(contarRegistros()).isEqualTo(1L);
    }

    @Test
    @DisplayName("RS-50: DELETE em /api/oportunidades/{id} responde 405 e nada muda")
    void delete_deveResponder405ENadaMudar() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);

        mvc.perform(delete("/api/oportunidades/{id}", id).cookie(sessaoDe(responsavel)).with(comTokenCsrf()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MENSAGEM_405));

        assertThat(linha(id).get("removida")).isEqualTo(false);
        assertThat(contarRegistros()).isZero();
    }

    // ---------- "Minhas oportunidades" (UC-16) ----------

    @Test
    @DisplayName("RS-11, RS-50: a lista própria traz só as da organização da sessão, inclui a removida pelo ADMIN com data e motivo e deixa fora a removida pela dona (RF-12 / CA-1, CA-3, CA-5)")
    void listarMinhasOportunidades_deveTrazerSoAsPropriasComARemocaoPeloAdmin() throws Exception {
        long responsavel = responsavelDe("maria@exemplo.com", "Coletivo Travessia", "PENDENTE");
        long organizacao = organizacaoDe(responsavel);
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");
        long antiga = inserirOportunidade(organizacao, "Oficina antiga", "oficinaantiga", "Recife", hoje.minusDays(3), false,
                LocalDateTime.of(2026, 10, 1, 9, 0));
        long recente = inserirOportunidade(organizacao, "Oficina recente", "oficinarecente", "Recife", hoje.plusDays(3), false,
                LocalDateTime.of(2026, 11, 30, 9, 0));
        long removidaPeloAdmin = inserirOportunidade(organizacao, "Mutirão de documentos", "mutiraodedocumentos", "Recife",
                hoje.plusDays(3), true, LocalDateTime.of(2026, 11, 15, 9, 0));
        jdbc.update("INSERT INTO decisao_oportunidade (oportunidade_id, acao, autor_id, autor_perfil, decidido_em, titulo, motivo) "
                + "VALUES (?, 'REMOVIDA', ?, 'ADMIN', '2026-11-28 10:30:00', 'Mutirão de documentos', ?)",
                removidaPeloAdmin, admin, MOTIVO_DO_ADMIN);
        long removidaPelaDona = inserirOportunidade(organizacao, "Curso removido", "cursoremovido", "Recife", hoje.plusDays(3), true,
                LocalDateTime.of(2026, 11, 29, 9, 0));
        jdbc.update("INSERT INTO decisao_oportunidade (oportunidade_id, acao, autor_id, autor_perfil, decidido_em, titulo, motivo) "
                + "VALUES (?, 'REMOVIDA', ?, 'ORGANIZACAO', '2026-11-29 10:30:00', 'Curso removido', NULL)", removidaPelaDona, responsavel);
        oportunidadeDe(responsavelDe("joana@exemplo.com", "Associação Nova Aurora", "APROVADA"));

        mvc.perform(get("/api/organizacoes/minha/oportunidades").cookie(sessaoDe(responsavel)).param("sort", "titulo,asc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[*].id").value(org.hamcrest.Matchers.contains((int) recente, (int) removidaPeloAdmin,
                        (int) antiga)))
                .andExpect(jsonPath("$.totalElementos").value(3))
                .andExpect(jsonPath("$.conteudo[0].aberta").value(true))
                .andExpect(jsonPath("$.conteudo[0].removidaPeloAdminEm").doesNotExist())
                .andExpect(jsonPath("$.conteudo[1].removidaPeloAdminEm").value(org.hamcrest.Matchers.startsWith("2026-11-28T10:30")))
                .andExpect(jsonPath("$.conteudo[1].motivoRemocao").value(MOTIVO_DO_ADMIN))
                .andExpect(jsonPath("$.conteudo[2].aberta").value(false));
    }

    @Test
    @DisplayName("RF-12 / CA-8: cada item de Minhas oportunidades traz resumo, também a removida pelo ADMIN")
    void listarMinhasOportunidades_deveTrazerOResumoEmCadaItem() throws Exception {
        long responsavel = responsavelDe("maria@exemplo.com", "Coletivo Travessia", "APROVADA");
        long organizacao = organizacaoDe(responsavel);
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");
        long curriculo = inserirParaBusca(organizacao, "Oficina de currículo", "Montagem de currículo e simulação de entrevista.",
                "Emprego e renda", "DESEMPREGADOS", "Recife", hoje.plusDays(10), false);
        long longa = inserirParaBusca(organizacao, "Oficina de leitura", DESCRICAO_DE_199, "Inclusão digital", "GERAL", "Recife",
                hoje.plusDays(10), false);
        long removida = inserirParaBusca(organizacao, "Mutirão de documentos", "Emissão gratuita de RG e CPF,\n\ncom   hora marcada.",
                "Documentação e cidadania", "GERAL", "Recife", hoje.plusDays(10), true);
        jdbc.update("INSERT INTO decisao_oportunidade (oportunidade_id, acao, autor_id, autor_perfil, decidido_em, titulo, motivo) "
                + "VALUES (?, 'REMOVIDA', ?, 'ADMIN', '2026-11-28 10:30:00', 'Mutirão de documentos', ?)",
                removida, admin, MOTIVO_DO_ADMIN);

        // a lista própria vem da criada por último para a primeira (UC-16)
        String corpo = corpoDe(mvc.perform(get("/api/organizacoes/minha/oportunidades").cookie(sessaoDe(responsavel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[*].id").value(org.hamcrest.Matchers.contains((int) removida, (int) longa,
                        (int) curriculo)))
                .andExpect(jsonPath("$.conteudo[0].resumo").value("Emissão gratuita de RG e CPF, com hora marcada."))
                .andExpect(jsonPath("$.conteudo[0].motivoRemocao").value(MOTIVO_DO_ADMIN))
                .andExpect(jsonPath("$.conteudo[1].resumo").value(RESUMO_DE_199))
                .andExpect(jsonPath("$.conteudo[2].resumo").value("Montagem de currículo e simulação de entrevista."))
                .andReturn());

        assertThat(corpo).doesNotContain(DESCRICAO_DE_199);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"CIDADAO", "ADMIN"})
    @DisplayName("RS-10: CIDADAO e ADMIN recebem 403 na lista própria de oportunidades (RF-12 / CA-4)")
    void listarMinhasOportunidades_deveResponder403_quandoNaoEOrganizacao(String perfil) throws Exception {
        long usuario = inserirUsuario("pessoa@exemplo.com", perfil);

        mvc.perform(get("/api/organizacoes/minha/oportunidades").cookie(sessaoDe(usuario)))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    @DisplayName("RS-09: a lista própria de oportunidades sem sessão responde 401")
    void listarMinhasOportunidades_deveResponder401_semSessao() throws Exception {
        mvc.perform(get("/api/organizacoes/minha/oportunidades"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    // ---------- perfil, sessão e CSRF (RS-06, RS-08, RS-09, RS-10) ----------

    static Stream<Arguments> quemNaoPodeEscrever() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("POST /api/oportunidades", "PUT /api/oportunidades/{id}")) {
            casos.add(Arguments.of(operacao, "CIDADAO", 403));
            casos.add(Arguments.of(operacao, "ADMIN", 403));
            casos.add(Arguments.of(operacao, "sem sessão", 401));
            casos.add(Arguments.of(operacao, "sessão inválida", 401));
            casos.add(Arguments.of(operacao, "dona sem token CSRF", 403));
        }
        casos.add(Arguments.of("POST /api/oportunidades/{id}/remocao", "CIDADAO", 403));
        casos.add(Arguments.of("POST /api/oportunidades/{id}/remocao", "sem sessão", 401));
        casos.add(Arguments.of("POST /api/oportunidades/{id}/remocao", "sessão inválida", 401));
        casos.add(Arguments.of("POST /api/oportunidades/{id}/remocao", "dona sem token CSRF", 403));
        casos.add(Arguments.of("POST /api/oportunidades/{id}/remocao", "ADMIN sem token CSRF", 403));
        return casos.build();
    }

    @ParameterizedTest(name = "{0} com {1}: {2}")
    @MethodSource("quemNaoPodeEscrever")
    @DisplayName("RS-10, RS-08, RS-09: perfil errado, sem sessão ou sem token CSRF não publica, não edita nem remove (RF-06 / CA-1, CA-2; RF-18 / CA-2)")
    void escrita_deveSerRecusada_quandoPerfilErradoSemSessaoOuSemCsrf(String operacao, String quem, int esperado) throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        MockHttpServletRequestBuilder pedido = switch (operacao) {
            case "POST /api/oportunidades" -> post("/api/oportunidades").contentType(MediaType.APPLICATION_JSON)
                    .content(json(corpoCom("titulo", "Oficina de currículo para iniciantes")));
            case "PUT /api/oportunidades/{id}" -> put("/api/oportunidades/{id}", id).contentType(MediaType.APPLICATION_JSON)
                    .content(json(corpoCom("vagas", 40)));
            default -> post("/api/oportunidades/{id}/remocao", id).contentType(MediaType.APPLICATION_JSON)
                    .content(corpoDeRemocao(MOTIVO_DO_ADMIN));
        };
        switch (quem) {
            case "CIDADAO" -> pedido.cookie(sessaoDe(inserirUsuario("joao@exemplo.com", "CIDADAO"))).with(comTokenCsrf());
            case "ADMIN" -> pedido.cookie(sessaoDe(inserirUsuario("carla.admin@exemplo.com", "ADMIN"))).with(comTokenCsrf());
            case "sem sessão" -> pedido.with(comTokenCsrf());
            case "sessão inválida" -> pedido.cookie(new Cookie(COOKIE_DE_SESSAO, "nao.e.um.token")).with(comTokenCsrf());
            case "ADMIN sem token CSRF" -> pedido.cookie(sessaoDe(inserirUsuario("carla.admin@exemplo.com", "ADMIN")));
            default -> pedido.cookie(sessaoDe(responsavel));
        }

        mvc.perform(pedido)
                .andExpect(status().is(esperado))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarOportunidades()).isEqualTo(1L);
        assertThat(linha(id).get("vagas")).isEqualTo(30);
        assertThat(linha(id).get("removida")).isEqualTo(false);
        assertThat(contarRegistros()).isZero();
    }

    @Test
    @DisplayName("RS-09: busca e detalhe são públicos, sem sessão")
    void leituras_devemSerPublicas() throws Exception {
        long id = oportunidadeDe(dona());

        mvc.perform(get("/api/oportunidades")).andExpect(status().isOk());
        mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk())
                .andExpect(header().doesNotExist("WWW-Authenticate"));
    }

    // ---------- rodada 1 do /gate da fatia 4: faltas apontadas pelo security-reviewer ----------

    private static String corpoDe(MvcResult resultado) throws Exception {
        return resultado.getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    private static LocalDateTime dataDoCorpo(String corpo, String caminho) {
        String texto = JsonPath.read(corpo, caminho);
        return LocalDateTime.parse(texto);
    }

    private static void pertoDe(Object valor, LocalDateTime esperado) {
        assertThat((LocalDateTime) valor).isCloseTo(esperado, org.assertj.core.api.Assertions.within(2, ChronoUnit.SECONDS));
    }

    private List<Number> idsDaBusca() throws Exception {
        return JsonPath.read(corpoDe(mvc.perform(get("/api/oportunidades")).andExpect(status().isOk()).andReturn()),
                "$.conteudo[*].id");
    }

    private static List<Long> comoLong(List<Number> ids) {
        return ids.stream().map(Number::longValue).toList();
    }

    // RS-09

    @Test
    @DisplayName("RS-09: as sugestões de cidade deixaram de existir")
    void sugestoesDeCidade_deixaramDeExistir() throws Exception {
        oportunidadeDe(dona());

        MvcResult resultado = mvc.perform(get("/api/oportunidades/cidades").param("termo", "re"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.id").value(VALOR_INVALIDO))
                .andReturn();

        assertThat(corpoDe(resultado)).startsWith("{").doesNotContain("Recife");
        semDetalheInterno(resultado);
        mvc.perform(post("/api/oportunidades/cidades").with(comTokenCsrf()))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    // RS-12

    @Test
    @DisplayName("RS-12: removida, id e organização no corpo da edição são ignorados")
    void atualizar_deveIgnorarRemovidaIdEOrganizacaoDoCorpo() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        long outraResponsavel = responsavelDe("joana@exemplo.com", "Associação Nova Aurora", "APROVADA");
        LocalDateTime agora = LocalDateTime.now(relogio);
        Map<String, Object> corpo = corpoCom("vagas", 40);
        corpo.put("id", id + 1000);
        corpo.put("organizacaoId", organizacaoDe(outraResponsavel));
        corpo.put("removida", true);
        corpo.put("editadaEm", "2020-01-01T00:00:00");

        mvc.perform(editar(sessaoDe(responsavel), id, corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.organizacaoNome").value("Coletivo Travessia"));

        Map<String, Object> gravada = linha(id);
        assertThat(((Number) gravada.get("organizacao_id")).longValue()).isEqualTo(organizacaoDe(responsavel));
        assertThat(gravada.get("removida")).isEqualTo(false);
        assertThat(gravada.get("vagas")).isEqualTo(40);
        pertoDe(gravada.get("editada_em"), agora);
        assertThat(contarOportunidades()).isEqualTo(1L);
        assertThat(contarRegistros()).isZero();
        mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk());
        assertThat(comoLong(idsDaBusca())).contains(id);
        mvc.perform(get("/api/organizacoes/minha/oportunidades").cookie(sessaoDe(outraResponsavel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(0));
    }

    @Test
    @DisplayName("RS-50, RS-12: o registro grava o usuário da sessão, o perfil dele e o relógio do servidor, mesmo com autor, perfil, data, ação e título no corpo")
    void remover_deveIgnorarAutorPerfilDataAcaoETituloDoCorpo() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");
        LocalDateTime agora = LocalDateTime.now(relogio);
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("motivo", MOTIVO_DO_ADMIN);
        corpo.put("autorId", responsavel);
        corpo.put("autorPerfil", "ORGANIZACAO");
        corpo.put("decididoEm", "2020-01-01T00:00:00");
        corpo.put("acao", "CRIADA");
        corpo.put("titulo", "Outro título enviado no corpo");

        mvc.perform(remover(sessaoDe(admin), id, json(corpo))).andExpect(status().isNoContent());

        Map<String, Object> registro = jdbc.queryForMap("SELECT * FROM decisao_oportunidade WHERE oportunidade_id = ?", id);
        assertThat(((Number) registro.get("autor_id")).longValue()).isEqualTo(admin);
        assertThat(registro.get("autor_perfil")).isEqualTo("ADMIN");
        assertThat(registro.get("acao")).isEqualTo("REMOVIDA");
        assertThat(registro.get("titulo")).isEqualTo(TITULO);
        pertoDe(registro.get("decidido_em"), agora);
    }

    // RS-14

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"REJEITADA", "PENDENTE"})
    @DisplayName("RS-14: detalhe responde 404 para oportunidade de organização rejeitada ou pendente (RF-16 / CA-5)")
    void detalhar_deveResponder404_quandoOrganizacaoRejeitadaOuPendente(String status) throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk());
        // rejeitada (ou de volta a pendente) depois de publicar
        jdbc.update("UPDATE organizacao SET status = ? WHERE usuario_id = ?", status, responsavel);

        mvc.perform(get("/api/oportunidades/{id}", id))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        assertThat(idsDaBusca()).isEmpty();
    }

    // RS-16

    @Test
    @DisplayName("RS-16: texto acima do teto no valor bruto responde 400 sem ser normalizado")
    void criar_deveConferirOTetoNoValorBruto() throws Exception {
        long responsavel = dona();

        mvc.perform(publicar(sessaoDe(responsavel), corpoCom("titulo", "Curso" + " ".repeat(196))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.titulo").exists());
        assertThat(contarOportunidades()).isZero();

        MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel), corpoCom("titulo", "Curso" + " ".repeat(195))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value("Curso"))
                .andReturn();
        assertThat(linha(((Number) JsonPath.read(corpoDe(resultado), "$.id")).longValue()).get("titulo")).isEqualTo("Curso");
    }

    @Test
    @DisplayName("RS-16: título, local e cidade são devolvidos normalizados na edição, no detalhe e na busca (RF-11 / CA-10)")
    void atualizar_deveDevolverOsTextosNormalizadosNaEdicaoNoDetalheENaBusca() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        Map<String, Object> corpo = corpoValido();
        corpo.put("titulo", "  Curso​   de informática ");
        corpo.put("local", "  Rua da Aurora,​  100 ");
        corpo.put("cidade", " Santa​ Bárbara d’Oeste ");
        // cidade pela lista do IBGE: Santa Bárbara d'Oeste é de SP
        corpo.put("uf", "SP");

        mvc.perform(editar(sessaoDe(responsavel), id, corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Curso de informática"))
                .andExpect(jsonPath("$.local").value("Rua da Aurora, 100"))
                .andExpect(jsonPath("$.cidade").value("Santa Bárbara d'Oeste"));
        mvc.perform(get("/api/oportunidades/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Curso de informática"))
                .andExpect(jsonPath("$.local").value("Rua da Aurora, 100"))
                .andExpect(jsonPath("$.cidade").value("Santa Bárbara d'Oeste"));
        mvc.perform(get("/api/oportunidades"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].titulo").value("Curso de informática"))
                .andExpect(jsonPath("$.conteudo[0].local").value("Rua da Aurora, 100"))
                .andExpect(jsonPath("$.conteudo[0].cidade").value("Santa Bárbara d'Oeste"));
    }

    static Stream<Arguments> cidadesAoPublicarEAoEditar() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("publicar", "editar")) {
            for (String aceita : List.of("Embu-Guaçu", "Santa Bárbara d'Oeste", "Santa Bárbara d’Oeste")) {
                casos.add(Arguments.of(operacao, aceita, true));
            }
            for (String recusada : List.of("Recife 2", "Rec.", "81 99999-0000", "PIX: Recife")) {
                casos.add(Arguments.of(operacao, recusada, false));
            }
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0} \"{1}\": aceita {2}")
    @MethodSource("cidadesAoPublicarEAoEditar")
    @DisplayName("RF-11 / CA-11, RS-16: cidade com número ou símbolo responde 400 com \"Escolha uma cidade da lista.\", e as da lista com hífen e apóstrofo são aceitas com o nome oficial")
    void cidade_deveAceitarSoLetrasEspacoHifenEApostrofo(String operacao, String cidade, boolean aceita) throws Exception {
        long responsavel = dona();
        boolean editando = "editar".equals(operacao);
        long id = editando ? oportunidadeDe(responsavel) : 0L;
        // cidade pela lista do IBGE: as três aceitas são de SP; as recusadas, com SP, também não estão na lista
        Map<String, Object> corpo = corpoCom("cidade", cidade);
        corpo.put("uf", "SP");
        MockHttpServletRequestBuilder pedido = editando ? editar(sessaoDe(responsavel), id, corpo)
                : publicar(sessaoDe(responsavel), corpo);

        if (aceita) {
            mvc.perform(pedido)
                    .andExpect(status().is(editando ? 200 : 201))
                    .andExpect(jsonPath("$.cidade").value(cidade.replace('’', '\'')));
        } else {
            mvc.perform(pedido)
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.cidade").value(MENSAGEM_CIDADE_FORA_DA_LISTA));
            if (editando) {
                assertThat(linha(id).get("cidade")).isEqualTo("Recife");
                assertThat(linha(id).get("editada_em")).isNull();
            } else {
                assertThat(contarOportunidades()).isZero();
            }
        }
    }

    @Test
    @DisplayName("RS-16: o apóstrofo tipográfico da cidade é gravado como apóstrofo comum (RF-11 / CA-11, CO-3)")
    void criar_deveGravarOApostrofoComumEAcharPeloTexto() throws Exception {
        long responsavel = dona();
        long comApostrofoComum = inserirOportunidade(organizacaoDe(responsavel), "Oficina de curriculo", "oficinadecurriculo",
                "Santa Bárbara d'Oeste", hoje.plusDays(10), false, LocalDateTime.of(2026, 11, 1, 9, 0));
        Map<String, Object> corpo = corpoCom("cidade", "Santa Bárbara d’Oeste");
        // cidade pela lista do IBGE: Santa Bárbara d'Oeste é de SP
        corpo.put("uf", "SP");
        corpo.put("titulo", "Oficina d’Arte para iniciantes");

        MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel), corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cidade").value("Santa Bárbara d'Oeste"))
                .andExpect(jsonPath("$.titulo").value("Oficina d’Arte para iniciantes"))
                .andReturn();
        long publicada = ((Number) JsonPath.read(corpoDe(resultado), "$.id")).longValue();

        assertThat(linha(publicada).get("cidade")).isEqualTo("Santa Bárbara d'Oeste");
        mvc.perform(get("/api/oportunidades/{id}", publicada))
                .andExpect(jsonPath("$.cidade").value("Santa Bárbara d'Oeste"))
                .andExpect(jsonPath("$.titulo").value("Oficina d’Arte para iniciantes"));
        // busca ampliada: a cidade é procurada pelo texto, e as duas grafias gravadas são a mesma
        List<Number> encontradas = JsonPath.read(corpoDe(mvc.perform(get("/api/oportunidades")
                .param("texto", "Santa Bárbara")).andExpect(status().isOk()).andReturn()), "$.conteudo[*].id");
        assertThat(comoLong(encontradas)).containsExactlyInAnyOrder(comApostrofoComum, publicada);
        // RF-11 / CA-11: o d’Oeste do teclado do celular (U+2019) acha a cidade gravada com o apóstrofo comum
        List<Number> peloTipografico = JsonPath.read(corpoDe(mvc.perform(get("/api/oportunidades")
                .param("texto", "Santa Bárbara d’Oeste")).andExpect(status().isOk()).andReturn()), "$.conteudo[*].id");
        assertThat(comoLong(peloTipografico)).containsExactlyInAnyOrder(comApostrofoComum, publicada);
        // o título guarda o ’ como veio: as duas grafias digitadas o acham
        for (String grafia : List.of("d’Arte", "d'Arte")) {
            List<Number> peloTitulo = JsonPath.read(corpoDe(mvc.perform(get("/api/oportunidades").param("texto", grafia))
                    .andExpect(status().isOk()).andReturn()), "$.conteudo[*].id");
            assertThat(comoLong(peloTitulo)).as("texto=%s", grafia).containsExactly(publicada);
        }
    }

    @Test
    @DisplayName("RS-16: descrição só de caracteres invisíveis responde 400, e as quebras de linha são devolvidas")
    void criar_deveRecusarDescricaoInvisivelEDevolverAsQuebras() throws Exception {
        long responsavel = dona();

        mvc.perform(publicar(sessaoDe(responsavel), corpoCom("descricao", "​".repeat(20))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.descricao").value(MENSAGEM_SEM_DESCRICAO));
        assertThat(contarOportunidades()).isZero();

        MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel),
                        corpoCom("descricao", "Linha um da oficina gratuita.\n\nLinha dois‮ com o horário.")))
                .andExpect(status().isCreated()).andReturn();
        long id = ((Number) JsonPath.read(corpoDe(resultado), "$.id")).longValue();

        mvc.perform(get("/api/oportunidades/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.descricao").value("Linha um da oficina gratuita.\n\nLinha dois com o horário."));
    }

    // RS-22

    @Test
    @DisplayName("RS-22, RS-48: o detalhe traz as datas da oportunidade e nada da edição da organização")
    void detalhar_deveTrazerAsDatasDoServidorSemNadaDaOrganizacaoNemDoResponsavel() throws Exception {
        long responsavel = dona();
        // a organização foi editada e tem versão: nada disso pode vazar no detalhe
        jdbc.update("UPDATE organizacao SET editado_em = '2026-11-25 10:00:00', versao = 7 WHERE usuario_id = ?", responsavel);
        LocalDateTime publicadaEm = LocalDateTime.now(relogio);
        MvcResult publicada = mvc.perform(publicar(sessaoDe(responsavel), corpoValido())).andExpect(status().isCreated()).andReturn();
        long id = ((Number) JsonPath.read(corpoDe(publicada), "$.id")).longValue();
        relogio.avancar(Duration.ofHours(3));
        LocalDateTime editadaEm = LocalDateTime.now(relogio);
        mvc.perform(editar(sessaoDe(responsavel), id, corpoCom("vagas", 40))).andExpect(status().isOk());

        String corpo = corpoDe(mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk()).andReturn());

        pertoDe(dataDoCorpo(corpo, "$.criadaEm"), publicadaEm);
        pertoDe(dataDoCorpo(corpo, "$.editadaEm"), editadaEm);
        for (String campo : List.of("editadoEm", "versao", "usuario", "usuarioId", "responsavel", "email")) {
            assertThat((List<?>) JsonPath.read(corpo, "$.." + campo)).as(campo).isEmpty();
        }
        assertThat(corpo).doesNotContain("maria@exemplo.com", "Pessoa Fictícia", "2026-11-25");
    }

    // RS-50

    @Test
    @DisplayName("RS-50: remover pela dona e pelo ADMIN deixa um registro cada, com o autor da sessão e o relógio do servidor")
    void remover_pelaDonaEPeloAdmin_deveRegistrarCadaUmComORelogioDoServidor() throws Exception {
        long responsavel = dona();
        long daDona = oportunidadeDe(responsavel);
        long doAdmin = inserirOportunidade(organizacaoDe(responsavel), "Oficina de currículo", "oficinadecurriculo", "Recife",
                hoje.plusDays(30), false, LocalDateTime.of(2026, 11, 21, 9, 0));
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");

        LocalDateTime primeiro = LocalDateTime.now(relogio);
        mvc.perform(remover(sessaoDe(responsavel), daDona, null)).andExpect(status().isNoContent()).andExpect(content().string(""));
        relogio.avancar(Duration.ofMinutes(10));
        LocalDateTime segundo = LocalDateTime.now(relogio);
        mvc.perform(remover(sessaoDe(admin), doAdmin, corpoDeRemocao(MOTIVO_DO_ADMIN)))
                .andExpect(status().isNoContent()).andExpect(content().string(""));

        assertThat(contarRegistros()).isEqualTo(2L);
        Map<String, Object> daOrganizacao = jdbc.queryForMap("SELECT * FROM decisao_oportunidade WHERE oportunidade_id = ?", daDona);
        assertThat(daOrganizacao.get("acao")).isEqualTo("REMOVIDA");
        assertThat(((Number) daOrganizacao.get("autor_id")).longValue()).isEqualTo(responsavel);
        assertThat(daOrganizacao.get("autor_perfil")).isEqualTo("ORGANIZACAO");
        assertThat(daOrganizacao.get("titulo")).isEqualTo(TITULO);
        assertThat(daOrganizacao.get("motivo")).isNull();
        pertoDe(daOrganizacao.get("decidido_em"), primeiro);
        Map<String, Object> doAdministrador = jdbc.queryForMap("SELECT * FROM decisao_oportunidade WHERE oportunidade_id = ?", doAdmin);
        assertThat(doAdministrador.get("acao")).isEqualTo("REMOVIDA");
        assertThat(((Number) doAdministrador.get("autor_id")).longValue()).isEqualTo(admin);
        assertThat(doAdministrador.get("autor_perfil")).isEqualTo("ADMIN");
        assertThat(doAdministrador.get("titulo")).isEqualTo("Oficina de currículo");
        assertThat(doAdministrador.get("motivo")).isEqualTo(MOTIVO_DO_ADMIN);
        pertoDe(doAdministrador.get("decidido_em"), segundo);
        for (long id : List.of(daDona, doAdmin)) {
            mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isNotFound());
        }
        assertThat(idsDaBusca()).isEmpty();
    }

    @Test
    @DisplayName("RS-50, RS-22: a data e o motivo da remoção pelo ADMIN só aparecem para a organização dona")
    void minhasOportunidades_deveMostrarDataEMotivoSoParaADonaSemIdentificarOAdmin() throws Exception {
        long responsavelA = dona();
        long organizacaoA = organizacaoDe(responsavelA);
        long responsavelB = responsavelDe("joana@exemplo.com", "Associação Nova Aurora", "APROVADA");
        long daB = inserirOportunidade(organizacaoDe(responsavelB), "Oficina da outra organizacao", "oficinadaoutraorganizacao",
                "Recife", hoje.plusDays(30), false, LocalDateTime.of(2026, 11, 22, 9, 0));
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Carla Reconhecivel Mendes', 'carla.reconhecivel@exemplo.com', ?, NULL, 'ADMIN', true, NOW())", "x".repeat(60));
        long admin = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'carla.reconhecivel@exemplo.com'", Long.class);
        long removidaPeloAdmin = oportunidadeDe(responsavelA);
        long removidaPelaDona = inserirOportunidade(organizacaoA, "Oficina de currículo", "oficinadecurriculo", "Recife",
                hoje.plusDays(30), false, LocalDateTime.of(2026, 11, 21, 9, 0));
        String motivo = "Motivo reconhecivel: a oferta cobra taxa de matricula, e o edital exige gratuidade.";
        LocalDateTime agora = LocalDateTime.now(relogio);

        mvc.perform(remover(sessaoDe(admin), removidaPeloAdmin, corpoDeRemocao(motivo))).andExpect(status().isNoContent());
        mvc.perform(remover(sessaoDe(responsavelA), removidaPelaDona, null)).andExpect(status().isNoContent());

        String daDona = corpoDe(mvc.perform(get("/api/organizacoes/minha/oportunidades").cookie(sessaoDe(responsavelA)))
                .andExpect(status().isOk()).andReturn());
        assertThat(comoLong(JsonPath.read(daDona, "$.conteudo[*].id"))).containsExactly(removidaPeloAdmin);
        assertThat((String) JsonPath.read(daDona, "$.conteudo[0].motivoRemocao")).isEqualTo(motivo);
        pertoDe(dataDoCorpo(daDona, "$.conteudo[0].removidaPeloAdminEm"), agora);
        assertThat(daDona).doesNotContain("Carla Reconhecivel Mendes", "carla.reconhecivel@exemplo.com");
        for (String campo : List.of("autorId", "autorPerfil", "autor", "autorNome", "email")) {
            assertThat((List<?>) JsonPath.read(daDona, "$.." + campo)).as(campo).isEmpty();
        }

        String daOutra = corpoDe(mvc.perform(get("/api/organizacoes/minha/oportunidades").cookie(sessaoDe(responsavelB)))
                .andExpect(status().isOk()).andReturn());
        assertThat(comoLong(JsonPath.read(daOutra, "$.conteudo[*].id"))).containsExactly(daB);
        assertThat(daOutra).doesNotContain(motivo, TITULO);
        String busca = corpoDe(mvc.perform(get("/api/oportunidades")).andExpect(status().isOk()).andReturn());
        assertThat(comoLong(JsonPath.read(busca, "$.conteudo[*].id"))).containsExactly(daB);
        assertThat(busca).doesNotContain(motivo, TITULO);
        mvc.perform(get("/api/oportunidades/{id}", removidaPeloAdmin)).andExpect(status().isNotFound());
    }

    @ParameterizedTest(name = "{0} caracteres")
    @ValueSource(ints = {10, 500})
    @DisplayName("RS-50: o motivo do ADMIN com 10 e com 500 caracteres é aceito (RF-18 / CA-3)")
    void remover_peloAdmin_deveAceitarMotivoNosLimites(int tamanho) throws Exception {
        long id = oportunidadeDe(dona());
        String motivo = "m".repeat(tamanho);

        mvc.perform(remover(sessaoDe(inserirUsuario("carla.admin@exemplo.com", "ADMIN")), id, corpoDeRemocao(motivo)))
                .andExpect(status().isNoContent());

        assertThat(linha(id).get("removida")).isEqualTo(true);
        assertThat(jdbc.queryForObject("SELECT motivo FROM decisao_oportunidade WHERE oportunidade_id = ?", String.class, id))
                .isEqualTo(motivo);
    }

    @Test
    @DisplayName("RS-50: não existe remoção sem registro: DELETE em /api/oportunidades/{id} responde 405 também com a sessão do ADMIN, e nada muda")
    void delete_deveResponder405_tambemParaOAdmin() throws Exception {
        long id = oportunidadeDe(dona());
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");

        mvc.perform(delete("/api/oportunidades/{id}", id).cookie(sessaoDe(admin)).with(comTokenCsrf()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MENSAGEM_405));

        assertThat(linha(id).get("removida")).isEqualTo(false);
        assertThat(contarRegistros()).isZero();
    }

    // RF-14 / CA-2

    @Test
    @DisplayName("RF-14 / CA-2: a dona remove a oportunidade com inscrições, responde 204 e as inscrições continuam")
    void remover_pelaDona_deveResponder204_comInscricoes() throws Exception {
        long responsavel = dona();
        long id = oportunidadeDe(responsavel);
        inscrever("ana@exemplo.com", id, "ACEITA");
        inscrever("bia@exemplo.com", id, "PENDENTE");

        mvc.perform(remover(sessaoDe(responsavel), id, null)).andExpect(status().isNoContent());

        assertThat(linha(id).get("removida")).isEqualTo(true);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM inscricao WHERE oportunidade_id = ?", Long.class, id)).isEqualTo(2L);
        assertThat(contarRegistros()).isEqualTo(1L);
    }

    // ---------- cidade pela lista do IBGE (UC-10, UC-11, UC-15, UC-17; RS-12, RS-16, RS-22, RS-48, RS-57) ----------

    @Autowired
    private OportunidadeRepository oportunidadeRepository;

    /** Oportunidade disponível e aberta, gravada direto no banco, com a modalidade, a cidade e o código dados. */
    private long inserirOportunidadeComCidade(long organizacaoId, String titulo, String modalidade, String cidade, String uf,
            Integer codigo) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, codigo_ibge, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "VALUES (?, ?, ?, ?, 'MULHERES', ?, ?, ?, ?, ?, ?, 30, NULL, false, ?, ?, ?)",
                organizacaoId, categoria, titulo, DESCRICAO, modalidade, cidade, uf, codigo,
                "ONLINE".equals(modalidade) ? null : "Rua da Aurora, 100", hoje.plusDays(30), hoje.plusDays(35).atTime(14, 0),
                LocalDateTime.of(2026, 11, 20, 9, 0), titulo.toLowerCase().replaceAll("[^a-z]", ""));
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    /** A oportunidade de oportunidadeDe, com o código de Recife: o registro atual, gravado depois desta etapa. */
    private long oportunidadeComCodigoDe(long responsavel) {
        long id = oportunidadeDe(responsavel);
        jdbc.update("UPDATE oportunidade SET codigo_ibge = 2611606 WHERE id = ?", id);
        return id;
    }

    /** Publica (UC-15) ou edita (UC-17, sem inscrição aceita) com a cidade e a UF dadas; corpo a mais entra no pedido. */
    private MvcResult enviarCidade(String operacao, long responsavel, long id, Object cidade, String uf,
            Map<String, Object> aMais) throws Exception {
        Map<String, Object> corpo = "editar".equals(operacao) ? corpoDaGravada() : corpoValido();
        corpo.put("cidade", cidade);
        corpo.put("uf", uf);
        corpo.putAll(aMais);
        return mvc.perform("editar".equals(operacao) ? editar(sessaoDe(responsavel), id, corpo) : publicar(sessaoDe(responsavel), corpo))
                .andReturn();
    }

    private MvcResult enviarCidade(String operacao, long responsavel, long id, Object cidade, String uf) throws Exception {
        return enviarCidade(operacao, responsavel, id, cidade, uf, Map.of());
    }

    /** O id da oportunidade da operação: a publicada sai da resposta. */
    private static long idDe(String operacao, MvcResult resultado, long idDaEditada) throws Exception {
        return "editar".equals(operacao) ? idDaEditada : ((Number) JsonPath.read(corpoDe(resultado), "$.id")).longValue();
    }

    /** RS-57 (IB-4): a marca da oportunidade não sai no OportunidadeResponse; é conferida na linha gravada. */
    private boolean cidadeForaDaListaNaLinha(long id) {
        return oportunidadeRepository.findById(id).orElseThrow().cidadeForaDaLista();
    }

    private static void semMarcaNemCodigo(String corpo) {
        assertThat(corpo).doesNotContain("cidadeForaDaLista", "codigoIbge", "codigo_ibge", "municipio", "2611606", "2609600",
                "3545803", "3515103", "5002209");
    }

    static Stream<Arguments> cidadesQueResolvemNasDuasOperacoes() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("publicar", "editar")) {
            casos.add(Arguments.of(operacao, "recife", "PE", "Recife", 2611606));
            casos.add(Arguments.of(operacao, "RECIFE", "PE", "Recife", 2611606));
            casos.add(Arguments.of(operacao, "  Recife ", "PE", "Recife", 2611606));
            casos.add(Arguments.of(operacao, "Santa Barbara d’Oeste", "SP", "Santa Bárbara d'Oeste", 3545803));
            casos.add(Arguments.of(operacao, "embu guacu", "SP", "Embu-Guaçu", 3515103));
            casos.add(Arguments.of(operacao, "Bonito", "MS", "Bonito", 5002209));
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0}: \"{1}\" com {2} vira \"{3}\"")
    @MethodSource("cidadesQueResolvemNasDuasOperacoes")
    @DisplayName("RS-57, RS-16: a cidade é resolvida pela chave dentro da UF e gravada com o nome e o código da lista (RF-11 / CA-18, RF-13 / CA-8)")
    void cidade_deveSerResolvidaPelaChaveEGravadaComNomeECodigoDaLista(String operacao, String enviada, String uf,
            String nomeDaLista, int codigo) throws Exception {
        long responsavel = dona();
        long editada = "editar".equals(operacao) ? oportunidadeComCodigoDe(responsavel) : 0L;

        MvcResult resultado = enviarCidade(operacao, responsavel, editada, enviada, uf);

        assertThat(resultado.getResponse().getStatus()).isEqualTo("editar".equals(operacao) ? 200 : 201);
        String corpo = corpoDe(resultado);
        assertThat((String) JsonPath.read(corpo, "$.cidade")).isEqualTo(nomeDaLista);
        semMarcaNemCodigo(corpo);
        long id = idDe(operacao, resultado, editada);
        assertThat(linha(id)).containsEntry("cidade", nomeDaLista).containsEntry("codigo_ibge", codigo).containsEntry("uf", uf);
        assertThat(cidadeForaDaListaNaLinha(id)).isFalse();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"publicar", "editar"})
    @DisplayName("RS-57, RS-16: cidade que não existe e cidade de outra UF respondem o mesmo 400 no campo cidade (RF-11 / CA-18, RF-13 / CA-11)")
    void cidade_deveResponderOMesmo400_quandoNaoExisteOuEDeOutraUf(String operacao) throws Exception {
        long responsavel = dona();
        long editada = "editar".equals(operacao) ? oportunidadeComCodigoDe(responsavel) : 0L;
        Map<String, Object> antes = editada == 0L ? null : linha(editada);

        MvcResult inexistente = enviarCidade(operacao, responsavel, editada, "Xyzópolis", "PE");
        MvcResult deOutraUf = enviarCidade(operacao, responsavel, editada, "Salvador", "PE");

        for (MvcResult resultado : List.of(inexistente, deOutraUf)) {
            assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
            assertThat(resultado.getResponse().getContentType()).startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            assertThat((String) JsonPath.read(corpoDe(resultado), "$.campos.cidade")).isEqualTo(MENSAGEM_CIDADE_FORA_DA_LISTA);
        }
        String corpo = corpoDe(inexistente);
        assertThat(corpoDe(deOutraUf)).isEqualTo(corpo);
        assertThat(corpo).doesNotContain("Xyzópolis", "Salvador", "BA", "Bahia");
        for (String[] caso : List.of(new String[] {"Olinda", "SP"}, new String[] {"Ceilândia", "DF"},
                new String[] {"Recife 2", "PE"})) {
            assertThat(corpoDe(enviarCidade(operacao, responsavel, editada, caso[0], caso[1])))
                    .as("%s com %s", caso[0], caso[1]).isEqualTo(corpo);
        }
        if (editada == 0L) {
            assertThat(contarOportunidades()).isZero();
        } else {
            assertThat(linha(editada)).isEqualTo(antes);
        }
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"publicar", "editar"})
    @DisplayName("RS-57, RS-16: o homônimo é decidido pela UF enviada: Bom Jesus com PI grava um código que começa por 22, e com RS, por 43")
    void cidade_deveDecidirOHomonimoPelaUf(String operacao) throws Exception {
        long responsavel = dona();
        long editada = "editar".equals(operacao) ? oportunidadeComCodigoDe(responsavel) : 0L;

        long comPiaui = idDe(operacao, enviarCidade(operacao, responsavel, editada, "Bom Jesus", "PI"), editada);
        assertThat(String.valueOf(linha(comPiaui).get("codigo_ibge"))).startsWith("22");

        // ao publicar, outro título: o mesmo responderia o 409 do título repetido
        long comRioGrandeDoSul = idDe(operacao, enviarCidade(operacao, responsavel, editada, "Bom Jesus", "RS",
                "editar".equals(operacao) ? Map.of() : Map.of("titulo", "Oficina de currículo para iniciantes")), editada);
        assertThat(String.valueOf(linha(comRioGrandeDoSul).get("codigo_ibge"))).startsWith("43");
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"publicar", "editar"})
    @DisplayName("RS-12, RS-57: código do município e cidadeForaDaLista no corpo são ignorados (RF-11 / CA-18)")
    void cidade_deveIgnorarCodigoEMarcaDoCorpo(String operacao) throws Exception {
        long responsavel = dona();
        long editada = "editar".equals(operacao) ? oportunidadeComCodigoDe(responsavel) : 0L;
        Map<String, Object> aMais = new LinkedHashMap<>();
        aMais.put("codigoIbge", 2609600);
        aMais.put("codigo_ibge", 2609600);
        aMais.put("municipio", "Olinda");
        aMais.put("cidadeForaDaLista", true);

        MvcResult resultado = enviarCidade(operacao, responsavel, editada, "Recife", "PE", aMais);

        assertThat(resultado.getResponse().getStatus()).isEqualTo("editar".equals(operacao) ? 200 : 201);
        semMarcaNemCodigo(corpoDe(resultado));
        long id = idDe(operacao, resultado, editada);
        assertThat(linha(id)).containsEntry("cidade", "Recife").containsEntry("codigo_ibge", 2611606);
        assertThat(cidadeForaDaListaNaLinha(id)).isFalse();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"publicar", "editar"})
    @DisplayName("RS-57, RS-16: cidade de vários KB responde 400 no campo, sem repetir o valor (RF-11 / CA-18)")
    void cidade_deveResponder400SemRepetirOValor_quandoVariosKb(String operacao) throws Exception {
        long responsavel = dona();
        long editada = "editar".equals(operacao) ? oportunidadeComCodigoDe(responsavel) : 0L;
        Map<String, Object> antes = editada == 0L ? null : linha(editada);
        List<String> nomes = List.of("Petrolina", "Garanhuns", "Caruaru", "Itamaracá", "Arcoverde");
        StringBuilder enorme = new StringBuilder();
        for (int i = 0; enorme.length() < 4000; i++) {
            enorme.append(nomes.get(i % nomes.size())).append(' ');
        }

        MvcResult resultado = enviarCidade(operacao, responsavel, editada, enorme.substring(0, 4000), "PE");

        assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
        String corpo = corpoDe(resultado);
        assertThat((String) JsonPath.read(corpo, "$.campos.cidade")).isNotBlank();
        assertThat(corpo.length()).isLessThan(1000);
        assertThat(corpo).doesNotContain(nomes.toArray(String[]::new));
        if (editada == 0L) {
            assertThat(contarOportunidades()).isZero();
        } else {
            assertThat(linha(editada)).isEqualTo(antes);
        }
    }

    @Test
    @DisplayName("RS-16: a UF continua obrigatória na oportunidade ONLINE sem cidade (RF-11 / CA-19)")
    void criar_deveExigirAUf_quandoOnlineSemCidade() throws Exception {
        long responsavel = dona();
        Map<String, Object> corpo = corpoCom("modalidade", "ONLINE");
        corpo.remove("cidade");
        corpo.remove("uf");

        mvc.perform(publicar(sessaoDe(responsavel), corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.uf").exists())
                .andExpect(jsonPath("$.campos.cidade").doesNotExist());
        assertThat(contarOportunidades()).isZero();

        corpo.put("uf", "PE");
        MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel), corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cidade").doesNotExist())
                .andExpect(jsonPath("$.uf").value("PE"))
                .andReturn();
        long id = ((Number) JsonPath.read(corpoDe(resultado), "$.id")).longValue();
        mvc.perform(get("/api/oportunidades/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidade").doesNotExist())
                .andExpect(jsonPath("$.uf").value("PE"));
        assertThat(linha(id)).containsEntry("cidade", null).containsEntry("codigo_ibge", null);
    }

    @Test
    @DisplayName("RF-11 / CA-19, RS-16: na ONLINE a cidade é opcional, e a informada é sempre conferida; PRESENCIAL e HIBRIDA sem cidade respondem 400")
    void criar_deveTratarACidadeDaOnline() throws Exception {
        long responsavel = dona();
        List<Long> semCidade = new ArrayList<>();
        int publicacao = 0;
        for (String vazia : new String[] {null, "   ", "​"}) {
            Map<String, Object> corpo = corpoCom("modalidade", "ONLINE");
            corpo.put("cidade", vazia);
            corpo.remove("local");
            corpo.put("titulo", "Curso online de informática, turma " + (char) ('A' + publicacao++));
            MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel), corpo)).andExpect(status().isCreated()).andReturn();
            semCidade.add(((Number) JsonPath.read(corpoDe(resultado), "$.id")).longValue());
        }
        for (long id : semCidade) {
            assertThat(linha(id)).containsEntry("cidade", null).containsEntry("codigo_ibge", null);
        }
        // RF-15 / CA-19: a ONLINE sem cidade aparece na busca sem filtros
        List<Number> naBusca = JsonPath.read(corpoDe(mvc.perform(get("/api/oportunidades")).andExpect(status().isOk()).andReturn()),
                "$.conteudo[*].id");
        assertThat(comoLong(naBusca)).containsAll(semCidade);

        Map<String, Object> comRecife = corpoCom("modalidade", "ONLINE");
        comRecife.put("cidade", "recife");
        comRecife.put("titulo", "Curso online de informática com Recife");
        MvcResult resultado = mvc.perform(publicar(sessaoDe(responsavel), comRecife))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.cidade").value("Recife")).andReturn();
        assertThat(linha(((Number) JsonPath.read(corpoDe(resultado), "$.id")).longValue())).containsEntry("codigo_ibge", 2611606);
        long antes = contarOportunidades();

        Map<String, Object> comRecife2 = corpoCom("modalidade", "ONLINE");
        comRecife2.put("cidade", "Recife 2");
        comRecife2.put("titulo", "Curso online de informática com Recife 2");
        mvc.perform(publicar(sessaoDe(responsavel), comRecife2))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.cidade").value(MENSAGEM_CIDADE_FORA_DA_LISTA));
        for (String modalidade : List.of("PRESENCIAL", "HIBRIDA")) {
            Map<String, Object> corpo = corpoCom("modalidade", modalidade);
            corpo.remove("cidade");
            corpo.put("titulo", "Curso de informática sem cidade " + modalidade.toLowerCase());
            mvc.perform(publicar(sessaoDe(responsavel), corpo))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.cidade").value("Informe a cidade."));
        }
        assertThat(contarOportunidades()).isEqualTo(antes);
    }

    @Test
    @DisplayName("RF-15 / CA-19, RF-16 / CA-17, RS-22: a busca e o detalhe não trazem a marca nem o código; a sinalizada continua na busca, e a ONLINE sem cidade não é achada por \"recife\"")
    void buscarEDetalhar_naoDevemTrazerMarcaNemCodigo() throws Exception {
        long organizacao = organizacaoDe(dona());
        long sinalizada = inserirOportunidadeComCidade(organizacao, "Oficina de currículo", "PRESENCIAL", "Recife", "PE", null);
        long onlineSemCidade = inserirOportunidadeComCidade(organizacao, "Curso online de planilhas", "ONLINE", null, "PE", null);
        long onlineEmRecife = inserirOportunidadeComCidade(organizacao, "Curso online de digitação", "ONLINE", "Recife", "PE",
                2611606);

        String porRecife = corpoDe(mvc.perform(get("/api/oportunidades").param("texto", "recife")).andExpect(status().isOk())
                .andReturn());
        assertThat(comoLong(JsonPath.read(porRecife, "$.conteudo[*].id"))).contains(sinalizada, onlineEmRecife)
                .doesNotContain(onlineSemCidade);
        String semFiltro = corpoDe(mvc.perform(get("/api/oportunidades")).andExpect(status().isOk()).andReturn());
        assertThat(comoLong(JsonPath.read(semFiltro, "$.conteudo[*].id"))).contains(sinalizada, onlineSemCidade, onlineEmRecife);
        semMarcaNemCodigo(porRecife);
        semMarcaNemCodigo(semFiltro);
        for (long id : List.of(sinalizada, onlineSemCidade, onlineEmRecife)) {
            semMarcaNemCodigo(corpoDe(mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk()).andReturn()));
        }
        mvc.perform(get("/api/oportunidades/{id}", onlineSemCidade)).andExpect(jsonPath("$.cidade").doesNotExist());
    }

    @Test
    @DisplayName("RF-13 / CA-11, RS-16, RS-48: dado antigo sem inscrição aceita: sem mudança salva e continua sinalizado; Recif com SP e Ceilândia respondem 400; Recife corrige")
    void atualizar_deveTratarODadoAntigoSemAceita() throws Exception {
        long responsavel = dona();
        long id = inserirOportunidadeComCidade(organizacaoDe(responsavel), TITULO, "PRESENCIAL", "Recif", "PE", null);

        Map<String, Object> mesmasVagas = corpoDaGravada();
        mesmasVagas.put("cidade", "Recif");
        mesmasVagas.put("vagas", 40);
        mvc.perform(editar(sessaoDe(responsavel), id, mesmasVagas)).andExpect(status().isOk()).andExpect(jsonPath("$.vagas").value(40));
        assertThat(linha(id)).containsEntry("cidade", "Recif").containsEntry("codigo_ibge", null);
        assertThat(cidadeForaDaListaNaLinha(id)).isTrue();
        Map<String, Object> antes = linha(id);

        for (String[] caso : List.of(new String[] {"Recif", "SP"}, new String[] {"Ceilândia", "PE"})) {
            mvc.perform(editar(sessaoDe(responsavel), id, corpoDaGravadaCom(caso[0], caso[1])))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.cidade").value(MENSAGEM_CIDADE_FORA_DA_LISTA));
        }
        assertThat(linha(id)).isEqualTo(antes);

        mvc.perform(editar(sessaoDe(responsavel), id, corpoDaGravadaCom("Recife", "PE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidade").value("Recife"));
        assertThat(linha(id)).containsEntry("cidade", "Recife").containsEntry("codigo_ibge", 2611606);
        assertThat(cidadeForaDaListaNaLinha(id)).isFalse();
    }

    private Map<String, Object> corpoDaGravadaCom(String cidade, String uf) {
        Map<String, Object> corpo = corpoDaGravada();
        corpo.put("cidade", cidade);
        corpo.put("uf", uf);
        return corpo;
    }

    @Test
    @DisplayName("RF-13 / CA-11, RS-48: dado antigo com inscrição aceita: sem mudança salva e continua sinalizado; a correção para Recife responde 409 e nada muda")
    void atualizar_deveTravarACorrecaoDoDadoAntigo_quandoHaAceita() throws Exception {
        long responsavel = dona();
        long id = inserirOportunidadeComCidade(organizacaoDe(responsavel), TITULO, "PRESENCIAL", "Recif", "PE", null);
        inscrever("ana@exemplo.com", id, "ACEITA");

        Map<String, Object> outraDescricao = corpoDaGravadaCom("RECIF", "PE");
        outraDescricao.put("descricao", "Oficina gratuita para montar o primeiro currículo, com computador e impressão.");
        mvc.perform(editar(sessaoDe(responsavel), id, outraDescricao)).andExpect(status().isOk());
        assertThat(linha(id)).containsEntry("cidade", "Recif").containsEntry("codigo_ibge", null);
        assertThat(cidadeForaDaListaNaLinha(id)).isTrue();
        Map<String, Object> antes = linha(id);

        mvc.perform(editar(sessaoDe(responsavel), id, corpoDaGravadaCom("Recife", "PE")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_TRAVA));
        assertThat(linha(id)).isEqualTo(antes);
    }

    @Test
    @DisplayName("RF-13 / CA-8, RS-48: com inscrição aceita, a mesma cidade em outra grafia salva, e outra cidade, outra UF, cidade que não existe ou apagada respondem 409, sem 400")
    void atualizar_deveCompararACidadePeloCodigo_quandoHaAceita() throws Exception {
        long responsavel = dona();
        long id = oportunidadeComCodigoDe(responsavel);
        inscrever("ana@exemplo.com", id, "ACEITA");

        for (String grafia : List.of("recife", "RECIFE", " Recife ")) {
            Map<String, Object> corpo = corpoDaGravadaCom(grafia, "PE");
            corpo.put("vagas", 40);
            mvc.perform(editar(sessaoDe(responsavel), id, corpo)).andExpect(status().isOk());
            assertThat(linha(id)).containsEntry("cidade", "Recife").containsEntry("codigo_ibge", 2611606);
        }
        Map<String, Object> antes = linha(id);

        for (Object[] caso : List.of(new Object[] {"Olinda", "PE"}, new Object[] {"Recife", "PB"},
                new Object[] {"Xyzópolis", "PE"}, new Object[] {"Recife 2", "PE"}, new Object[] {"", "PE"})) {
            mvc.perform(editar(sessaoDe(responsavel), id, corpoDaGravadaCom((String) caso[0], (String) caso[1])))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.detail").value(MENSAGEM_TRAVA));
        }
        assertThat(linha(id)).isEqualTo(antes);
    }

    @Test
    @DisplayName("RF-13 / CA-12, RS-16, RS-48: a ONLINE que apaga a cidade fica sem cidade e sem código, com a UF; PRESENCIAL sem cidade responde 400; com inscrição aceita, apagar é mudança e responde 409")
    void atualizar_deveTratarACidadeDaOnline() throws Exception {
        long responsavel = dona();
        long id = inserirOportunidadeComCidade(organizacaoDe(responsavel), TITULO, "ONLINE", "Recife", "PE", 2611606);
        Map<String, Object> semCidade = corpoDaGravadaCom("", "PE");
        semCidade.put("modalidade", "ONLINE");
        semCidade.remove("local");

        mvc.perform(editar(sessaoDe(responsavel), id, semCidade)).andExpect(status().isOk());
        assertThat(linha(id)).containsEntry("cidade", null).containsEntry("codigo_ibge", null).containsEntry("uf", "PE");
        Map<String, Object> antes = linha(id);

        Map<String, Object> presencialSemCidade = corpoDaGravadaCom(null, "PE");
        presencialSemCidade.put("modalidade", "PRESENCIAL");
        presencialSemCidade.put("local", "Rua da Aurora, 100 — Boa Vista");
        mvc.perform(editar(sessaoDe(responsavel), id, presencialSemCidade))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.cidade").value("Informe a cidade."));
        assertThat(linha(id)).isEqualTo(antes);

        long comAceita = inserirOportunidadeComCidade(organizacaoDe(responsavel), "Curso online de planilhas", "ONLINE", "Recife",
                "PE", 2611606);
        inscrever("ana@exemplo.com", comAceita, "ACEITA");
        Map<String, Object> apagando = corpoDaGravadaCom("", "PE");
        apagando.put("titulo", "Curso online de planilhas");
        apagando.put("modalidade", "ONLINE");
        apagando.remove("local");
        Map<String, Object> antesDaAceita = linha(comAceita);
        mvc.perform(editar(sessaoDe(responsavel), comAceita, apagando))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_TRAVA));
        assertThat(linha(comAceita)).isEqualTo(antesDaAceita);
    }
}
