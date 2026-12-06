package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.service.TokenService;

/**
 * Endpoints de inscrição (fatia 5, endpoints 26 a 31), pela aplicação inteira, com a cadeia de segurança ativa e o
 * schema tsugira_test (UC-19 a UC-24; RF-19 a RF-24; RS-06, RS-08 a RS-14, RS-16, RS-22, RS-23, RS-26, RS-33).
 * Os nomes vêm de 06-rastreabilidade.md, seções "Inscrições" e "Fatia 5: inscrições".
 */
@ExtendWith(OutputCaptureExtension.class)
class InscricaoControllerTest extends TesteDeIntegracao {

    private static final long ID_INEXISTENTE = 999_999_999L;
    private static final String TITULO = "Curso gratuito de informática básica";
    private static final String LOCAL = "Rua da Aurora, 100 — Boa Vista";
    private static final String MENSAGEM_DA_MARIA = "Tenho interesse no turno da manhã.";
    private static final String MENSAGEM_501 = "A mensagem pode ter no máximo 500 caracteres.";
    private static final String MENSAGEM_JA_INSCRITA = "Você já está inscrito nesta oportunidade.";
    private static final String MENSAGEM_ENCERRADA = "As inscrições desta oportunidade estão encerradas.";
    private static final String MENSAGEM_SO_PENDENTE = "A mensagem só pode ser alterada enquanto a inscrição está pendente.";
    private static final String MENSAGEM_INDISPONIVEL = "Esta oportunidade não está mais disponível.";
    private static final String MENSAGEM_SEM_VAGA = "Todas as vagas desta oportunidade já foram preenchidas.";
    private static final String VALOR_INVALIDO = "Valor inválido.";

    @Autowired
    private TokenService tokenService;

    private LocalDate hoje;
    private long categoria;
    /** Responsável pela organização aprovada "Coletivo Travessia", dona de O3. */
    private long dona;
    private long organizacao;
    /** A oportunidade O3: aberta, 30 vagas, presencial. */
    private long o3;
    private long maria;
    private long joao;

    @BeforeEach
    void montarOCenario() {
        hoje = LocalDate.now(relogio);
        categoria = jdbc.queryForObject("SELECT id FROM categoria WHERE nome = 'Inclusão digital'", Long.class);
        dona = inserirUsuario("Responsável Fictícia", "travessia@exemplo.com", "ORGANIZACAO");
        organizacao = inserirOrganizacao(dona, "Coletivo Travessia", "APROVADA");
        o3 = inserirOportunidade(organizacao, TITULO, hoje.plusDays(30), 30);
        maria = inserirUsuario("Maria Souza", "maria@exemplo.com", "CIDADAO");
        joao = inserirUsuario("João Lima", "joao@exemplo.com", "CIDADAO");
    }

    // ---------- montagem dos dados (fictícios) ----------

    private long inserirUsuario(String nome, String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES (?, ?, ?, ?, ?, true, NOW())",
                nome, email, "x".repeat(60), "ADMIN".equals(perfil) ? null : "1990-05-10", perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    private long inserirOrganizacao(long usuarioId, String nome, String status) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, ?, 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, ?, NULL, NOW())",
                usuarioId, nome, status);
        return jdbc.queryForObject("SELECT id FROM organizacao WHERE usuario_id = ?", Long.class, usuarioId);
    }

    /** Oportunidade presencial gravada direto no banco, com o início dez dias depois do prazo, às 09:00. */
    private long inserirOportunidade(long organizacaoId, String titulo, LocalDate prazo, int vagas) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "VALUES (?, ?, ?, 'Aulas gratuitas de computador para quem nunca usou um.', 'MULHERES', 'PRESENCIAL', 'Recife', "
                + "'PE', ?, ?, ?, NULL, false, ?, NOW(), ?)",
                organizacaoId, categoria, titulo, LOCAL, prazo, vagas, prazo.plusDays(10).atTime(9, 0),
                titulo.toLowerCase().replaceAll("[^a-z0-9]", ""));
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    private long inscrever(long usuarioId, long oportunidadeId, String status, String mensagem, String criadoEm) {
        jdbc.update("INSERT INTO inscricao (usuario_id, oportunidade_id, mensagem, status, criado_em) VALUES (?, ?, ?, ?, ?)",
                usuarioId, oportunidadeId, mensagem, status, criadoEm);
        return jdbc.queryForObject("SELECT id FROM inscricao WHERE usuario_id = ? AND oportunidade_id = ?", Long.class,
                usuarioId, oportunidadeId);
    }

    private long inscricaoDaMaria(String status) {
        return inscrever(maria, o3, status, MENSAGEM_DA_MARIA, "2026-11-28 10:00:00");
    }

    private Cookie sessaoDe(long usuarioId) {
        return new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(usuarioId).getValue());
    }

    private static Map<String, Object> corpoDeInscricao(Object oportunidadeId, String mensagem) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("oportunidadeId", oportunidadeId);
        corpo.put("mensagem", mensagem);
        return corpo;
    }

    private static Map<String, Object> corpoDeMensagem(String mensagem) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("mensagem", mensagem);
        return corpo;
    }

    private static Map<String, Object> corpoDeStatus(String status) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("status", status);
        return corpo;
    }

    private MockHttpServletRequestBuilder inscreverPela(Cookie sessao, Map<String, Object> corpo) {
        return post("/api/inscricoes").cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder editarMensagem(Cookie sessao, long id, Map<String, Object> corpo) {
        return put("/api/inscricoes/{id}", id).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder cancelar(Cookie sessao, long id) {
        return delete("/api/inscricoes/{id}", id).cookie(sessao).with(comTokenCsrf());
    }

    private MockHttpServletRequestBuilder alterarStatus(Cookie sessao, long id, String novoStatus) {
        return put("/api/inscricoes/{id}/status", id).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpoDeStatus(novoStatus)));
    }

    private MockHttpServletRequestBuilder minhas(Cookie sessao) {
        return get("/api/inscricoes/minhas").cookie(sessao);
    }

    private MockHttpServletRequestBuilder inscritosDe(Cookie sessao, Object oportunidadeId) {
        return get("/api/inscricoes").param("oportunidadeId", String.valueOf(oportunidadeId)).cookie(sessao);
    }

    private Map<String, Object> linha(long inscricaoId) {
        return jdbc.queryForMap("SELECT * FROM inscricao WHERE id = ?", inscricaoId);
    }

    private long contarInscricoes() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM inscricao", Long.class);
    }

    private static String corpoDe(MvcResult resultado) throws Exception {
        return resultado.getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
    }

    // ---------- inscrever-se (UC-21, endpoint 26) ----------

    @Test
    @DisplayName("RF-19 / CA-1, RS-12: inscrever-se responde 201 com a inscrição PENDENTE do usuário da sessão, mesmo com outro dono, status e datas no corpo")
    void criar_deveResponder201ComInscricaoPendenteDaSessao() throws Exception {
        Map<String, Object> corpo = corpoDeInscricao(o3, MENSAGEM_DA_MARIA);
        corpo.put("status", "ACEITA");
        corpo.put("usuarioId", joao);
        corpo.put("id", 12345);
        corpo.put("criadoEm", "2020-01-01T00:00:00");

        String resposta = corpoDe(mvc.perform(inscreverPela(sessaoDe(maria), corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDENTE"))
                .andExpect(jsonPath("$.oportunidadeId").value(o3))
                .andExpect(jsonPath("$.oportunidadeTitulo").value(TITULO))
                .andExpect(jsonPath("$.organizacaoNome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$.mensagem").value(MENSAGEM_DA_MARIA))
                .andExpect(jsonPath("$.oportunidadeDisponivel").value(true))
                .andReturn());

        long id = ((Number) JsonPath.read(resposta, "$.id")).longValue();
        assertThat(id).isNotEqualTo(12345L);
        Map<String, Object> gravada = linha(id);
        assertThat(((Number) gravada.get("usuario_id")).longValue()).isEqualTo(maria);
        assertThat(gravada.get("status")).isEqualTo("PENDENTE");
        assertThat(gravada.get("criado_em").toString()).doesNotStartWith("2020");
    }

    @Test
    @DisplayName("RF-19 / CA-3: a inscrição sem mensagem responde 201, com a mensagem nula")
    void criar_deveResponder201_quandoSemMensagem() throws Exception {
        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(o3, null)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.mensagem").doesNotExist());

        assertThat(contarInscricoes()).isEqualTo(1L);
    }

    @Test
    @DisplayName("RS-16: mensagem com 501 caracteres no valor bruto responde 400 em campos.mensagem (RF-19 / CA-3, RF-21 / CA-3)")
    void criarEEditar_devemResponder400_quandoMensagemAcimaDe500NoValorBruto() throws Exception {
        // 499 letras e dois invisíveis: depois de normalizada caberia; o limite vale no valor bruto
        String bruta = "a".repeat(499) + "​​";

        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(o3, bruta)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.mensagem").value(MENSAGEM_501));
        assertThat(contarInscricoes()).isZero();

        long id = inscricaoDaMaria("PENDENTE");
        mvc.perform(editarMensagem(sessaoDe(maria), id, corpoDeMensagem("b".repeat(501))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.mensagem").value(MENSAGEM_501));
        assertThat(linha(id).get("mensagem")).isEqualTo(MENSAGEM_DA_MARIA);

        // 500 é aceito
        mvc.perform(editarMensagem(sessaoDe(maria), id, corpoDeMensagem("c".repeat(500)))).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RS-16: 499 letras + U+200B (500) responde 201, e as duas listas devolvem as 499 letras (RF-19 / CA-3, CA-13)")
    void criar_deveResponder201EGuardarAs499Letras_quandoMensagemTem500ComUmInvisivel() throws Exception {
        String letras = "a".repeat(499);

        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(o3, letras + "\u200B")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.mensagem").value(letras));

        mvc.perform(minhas(sessaoDe(maria)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].mensagem").value(letras));
        mvc.perform(inscritosDe(sessaoDe(dona), o3))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inscricoes.conteudo[0].mensagem").value(letras));
    }

    @Test
    @DisplayName("RS-16: oportunidadeId ausente na inscrição responde 400 em campos.oportunidadeId e nada é criado")
    void criar_deveResponder400_quandoOportunidadeIdAusente() throws Exception {
        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(null, MENSAGEM_DA_MARIA)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.oportunidadeId").exists());

        assertThat(contarInscricoes()).isZero();
    }

    @Test
    @DisplayName("RS-16: a mensagem é gravada e devolvida sem invisíveis, e a só de espaços vira nula (RF-19 / CA-13)")
    void mensagem_deveSerGravadaSemInvisiveisEAVaziaVirarNula() throws Exception {
        String resposta = corpoDe(mvc.perform(inscreverPela(sessaoDe(maria),
                corpoDeInscricao(o3, "Tenho interesse‮.\nPosso de manhã.")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.mensagem").value("Tenho interesse.\nPosso de manhã."))
                .andReturn());
        long id = ((Number) JsonPath.read(resposta, "$.id")).longValue();
        assertThat(linha(id).get("mensagem")).isEqualTo("Tenho interesse.\nPosso de manhã.");

        mvc.perform(editarMensagem(sessaoDe(maria), id, corpoDeMensagem("   ​  ")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mensagem").doesNotExist());
        assertThat(linha(id).get("mensagem")).isNull();

        mvc.perform(inscreverPela(sessaoDe(joao), corpoDeInscricao(o3, "  \t  ")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.mensagem").doesNotExist());
    }

    @Test
    @DisplayName("RF-19 / CA-2: a segunda inscrição na mesma oportunidade responde 409 e continua uma só")
    void criar_deveResponder409_quandoJaInscrita() throws Exception {
        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(o3, null))).andExpect(status().isCreated());

        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(o3, "De novo.")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_JA_INSCRITA));

        assertThat(contarInscricoes()).isEqualTo(1L);
    }

    @Test
    @DisplayName("RF-19 / CA-4: oportunidade encerrada responde 409 com a mensagem e nada é criado")
    void criar_deveResponder409_quandoEncerrada() throws Exception {
        long encerrada = inserirOportunidade(organizacao, "Oficina de currículo", hoje.minusDays(1), 10);

        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(encerrada, null)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_ENCERRADA));

        assertThat(contarInscricoes()).isZero();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"removida", "organização PENDENTE", "organização REJEITADA", "inexistente"})
    @DisplayName("RF-19 / CA-5, RS-14: oportunidade removida, de organização não aprovada ou inexistente responde 404 e nada é criado")
    void criar_deveResponder404_quandoOportunidadeIndisponivel(String caso) throws Exception {
        long oportunidade = switch (caso) {
            case "removida" -> {
                jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", o3);
                yield o3;
            }
            case "organização PENDENTE", "organização REJEITADA" -> {
                long responsavel = inserirUsuario("Outra Responsável", "aurora@exemplo.com", "ORGANIZACAO");
                long outra = inserirOrganizacao(responsavel, "Associação Nova Aurora", caso.endsWith("PENDENTE") ? "PENDENTE" : "REJEITADA");
                yield inserirOportunidade(outra, "Oficina de currículo", hoje.plusDays(30), 10);
            }
            default -> ID_INEXISTENTE;
        };
        // a mesma rota inscreve na disponível: o 404 abaixo é da oportunidade, não da rota
        long disponivel = inserirOportunidade(organizacao, "Oficina de leitura", hoje.plusDays(30), 10);
        mvc.perform(inscreverPela(sessaoDe(joao), corpoDeInscricao(disponivel, null))).andExpect(status().isCreated());

        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(oportunidade, null)))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarInscricoes()).isEqualTo(1L);
    }

    @Test
    @DisplayName("RF-22 / CA-2: depois de cancelar, inscrever-se de novo na oportunidade aberta responde 201")
    void criar_deveResponder201_quandoInscreveDeNovoDepoisDeCancelar() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        mvc.perform(cancelar(sessaoDe(maria), id)).andExpect(status().isNoContent());

        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(o3, null)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDENTE"));
    }

    @Test
    @DisplayName("RS-33: a inscrição com mensagem, aceita e recusada, e a edição da mensagem não escrevem a mensagem nem o e-mail no log")
    void inscricao_naoDeveEscreverMensagemNemEmailNoLog(CapturedOutput saida) throws Exception {
        long zuleica = inserirUsuario("Zuleica Registro", "zuleica.registro@exemplo.com", "CIDADAO");
        String sigilosa = "Mensagem sigilosa Zuleica 4412 sobre o turno.";
        String recusada = "Recusada sigilosa 9931 " + "x".repeat(490);

        String resposta = corpoDe(mvc.perform(inscreverPela(sessaoDe(zuleica), corpoDeInscricao(o3, sigilosa)))
                .andExpect(status().isCreated()).andReturn());
        long id = ((Number) JsonPath.read(resposta, "$.id")).longValue();
        mvc.perform(inscreverPela(sessaoDe(maria), corpoDeInscricao(o3, recusada))).andExpect(status().isBadRequest());
        mvc.perform(editarMensagem(sessaoDe(zuleica), id, corpoDeMensagem("Edição sigilosa 5520."))).andExpect(status().isOk());

        assertThat(saida.getAll()).doesNotContain(sigilosa, "sigilosa", "Recusada sigilosa", "zuleica.registro@exemplo.com",
                "Zuleica Registro");
    }

    // ---------- Minhas inscrições (UC-22, endpoint 27) ----------

    @Test
    @DisplayName("RF-20 / CA-1, RS-11: Minhas inscrições traz só as da pessoa da sessão, com título, organização, data, status e mensagem")
    void listarMinhas_deveTrazerSoAsDaSessao() throws Exception {
        long o4 = inserirOportunidade(organizacao, "Oficina de currículo", hoje.plusDays(20), 10);
        inscrever(maria, o3, "PENDENTE", MENSAGEM_DA_MARIA, "2026-11-28 10:00:00");
        inscrever(maria, o4, "RECUSADA", null, "2026-11-29 10:00:00");
        inscrever(joao, o3, "ACEITA", "Mensagem do João.", "2026-11-30 10:00:00");

        String corpo = corpoDe(mvc.perform(minhas(sessaoDe(maria)).param("usuarioId", String.valueOf(joao)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(2))
                .andExpect(jsonPath("$.conteudo[1].oportunidadeTitulo").value(TITULO))
                .andExpect(jsonPath("$.conteudo[1].organizacaoNome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$.conteudo[1].criadoEm").value(startsWith("2026-11-28T10:00")))
                .andExpect(jsonPath("$.conteudo[1].status").value("PENDENTE"))
                .andExpect(jsonPath("$.conteudo[1].mensagem").value(MENSAGEM_DA_MARIA))
                .andReturn());

        assertThat(corpo).doesNotContain("Mensagem do João.", "joao@exemplo.com");
    }

    @Test
    @DisplayName("RF-20 / CA-4, CA-5, RS-22: a inscrição aceita vem como ACEITA, com início, local e modalidade, e só com os campos do InscricaoResponse")
    void listarMinhas_deveTrazerAAceitaComInicioLocalEModalidade() throws Exception {
        inscricaoDaMaria("ACEITA");

        String corpo = corpoDe(mvc.perform(minhas(sessaoDe(maria)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].status").value("ACEITA"))
                .andExpect(jsonPath("$.conteudo[0].oportunidadeDisponivel").value(true))
                .andExpect(jsonPath("$.conteudo[0].oportunidadeInicio").value(startsWith(hoje.plusDays(40) + "T09:00")))
                .andExpect(jsonPath("$.conteudo[0].oportunidadeLocal").value(LOCAL))
                .andExpect(jsonPath("$.conteudo[0].oportunidadeModalidade").value("PRESENCIAL"))
                .andReturn());

        Map<String, Object> item = JsonPath.read(corpo, "$.conteudo[0]");
        assertThat(item.keySet()).isSubsetOf("id", "oportunidadeId", "oportunidadeTitulo", "organizacaoNome", "mensagem", "status",
                "criadoEm", "oportunidadeDisponivel", "oportunidadeInicio", "oportunidadeLocal", "oportunidadeModalidade",
                "oportunidadeEditadaEm");
        assertThat(corpo).doesNotContain("maria@exemplo.com", "1990-05-10", "travessia@exemplo.com");
    }

    @Test
    @DisplayName("RS-14, RS-22: Minhas inscrições não entrega local, início nem modalidade de oportunidade indisponível, e mantém título e organização (RF-20 / CA-3)")
    void listarMinhas_deveOcultarLocalInicioEModalidade_quandoOportunidadeIndisponivel() throws Exception {
        jdbc.update("UPDATE oportunidade SET removida = true, editada_em = '2026-11-30 08:00:00' WHERE id = ?", o3);
        long responsavel = inserirUsuario("Outra Responsável", "aurora@exemplo.com", "ORGANIZACAO");
        long rejeitada = inserirOrganizacao(responsavel, "Associação Nova Aurora", "REJEITADA");
        long deRejeitada = inserirOportunidade(rejeitada, "Oficina de currículo", hoje.plusDays(20), 10);
        inscrever(maria, o3, "ACEITA", null, "2026-11-28 10:00:00");
        inscrever(maria, deRejeitada, "PENDENTE", null, "2026-11-29 10:00:00");

        String corpo = corpoDe(mvc.perform(minhas(sessaoDe(maria)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].oportunidadeTitulo").value("Oficina de currículo"))
                .andExpect(jsonPath("$.conteudo[0].organizacaoNome").value("Associação Nova Aurora"))
                .andExpect(jsonPath("$.conteudo[1].oportunidadeTitulo").value(TITULO))
                .andExpect(jsonPath("$.conteudo[1].organizacaoNome").value("Coletivo Travessia"))
                .andReturn());

        for (int i = 0; i < 2; i++) {
            Map<String, Object> item = JsonPath.read(corpo, "$.conteudo[" + i + "]");
            assertThat(item.get("oportunidadeDisponivel")).isEqualTo(false);
            for (String campo : List.of("oportunidadeInicio", "oportunidadeLocal", "oportunidadeModalidade", "oportunidadeEditadaEm")) {
                assertThat(item.get(campo)).as(campo).isNull();
            }
        }
        assertThat(corpo).doesNotContain("Rua da Aurora", "2026-11-30T08:00");
    }

    @Test
    @DisplayName("RF-20 / CA-7: Minhas inscrições traz criadoEm e oportunidadeEditadaEm")
    void listarMinhas_deveTrazerADataDaInscricaoEADaEdicaoDaOportunidade() throws Exception {
        jdbc.update("UPDATE oportunidade SET editada_em = '2026-12-03 15:30:00' WHERE id = ?", o3);
        long nuncaEditada = inserirOportunidade(organizacao, "Oficina de currículo", hoje.plusDays(20), 10);
        inscrever(maria, o3, "PENDENTE", null, "2026-12-02 10:00:00");
        inscrever(maria, nuncaEditada, "PENDENTE", null, "2026-12-01 10:00:00");

        mvc.perform(minhas(sessaoDe(maria)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].criadoEm").value(startsWith("2026-12-02T10:00")))
                .andExpect(jsonPath("$.conteudo[0].oportunidadeEditadaEm").value(startsWith("2026-12-03T15:30")))
                .andExpect(jsonPath("$.conteudo[1].criadoEm").value(startsWith("2026-12-01T10:00")))
                .andExpect(jsonPath("$.conteudo[1].oportunidadeEditadaEm").doesNotExist());
    }

    @Test
    @DisplayName("RS-26: sort e size acima de 50 em Minhas inscrições são ignorados (RF-20 / CA-9)")
    void listarMinhas_deveIgnorarOSortDoClienteELimitarOTamanho() throws Exception {
        long o4 = inserirOportunidade(organizacao, "Oficina de currículo", hoje.plusDays(20), 10);
        long o5 = inserirOportunidade(organizacao, "Oficina de leitura", hoje.plusDays(20), 10);
        long dia28 = inscrever(maria, o3, "PENDENTE", null, "2026-11-28 10:00:00");
        long dia30 = inscrever(maria, o4, "ACEITA", null, "2026-11-30 10:00:00");
        long dia29 = inscrever(maria, o5, "RECUSADA", null, "2026-11-29 10:00:00");

        String corpo = corpoDe(mvc.perform(minhas(sessaoDe(maria)).param("size", "100").param("sort", "criadoEm,asc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tamanho").value(50))
                .andReturn());

        List<Number> ids = JsonPath.read(corpo, "$.conteudo[*].id");
        assertThat(ids.stream().map(Number::longValue).toList()).containsExactly(dia30, dia29, dia28);
    }

    static Stream<Arguments> ordensQueAsListasNaoMostram() {
        return Stream.of(Arguments.of("usuario.dataNascimento,asc"), Arguments.of("usuario.dataNascimento,desc"),
                Arguments.of("campoQueNaoExiste,asc"), Arguments.of("criadoEm,asc&sort=campoQueNaoExiste"));
    }

    @ParameterizedTest(name = "sort={0}")
    @MethodSource("ordensQueAsListasNaoMostram")
    @DisplayName("RS-26: sort por campo que a resposta não mostra ou que não existe não muda a ordem nem dá 500, nas duas listas de inscrições")
    void listas_devemIgnorarSortPorCampoOcultoOuInexistente(String sort) throws Exception {
        long o4 = inserirOportunidade(organizacao, "Oficina de currículo", hoje.plusDays(20), 10);
        long ana = inserirUsuario("Ana Paz", "ana@exemplo.com", "CIDADAO");
        jdbc.update("UPDATE usuario SET data_nascimento = '1970-01-01' WHERE id = ?", joao);
        jdbc.update("UPDATE usuario SET data_nascimento = '2000-12-31' WHERE id = ?", ana);
        long daMariaEmO3 = inscrever(maria, o3, "PENDENTE", null, "2026-11-28 10:00:00");
        long daMariaEmO4 = inscrever(maria, o4, "ACEITA", null, "2026-11-30 10:00:00");
        long doJoao = inscrever(joao, o3, "RECUSADA", null, "2026-11-30 10:00:00");
        long daAna = inscrever(ana, o3, "PENDENTE", null, "2026-11-29 10:00:00");
        String[] valores = sort.split("&sort=");

        String minhas = corpoDe(mvc.perform(minhas(sessaoDe(maria)).param("sort", valores))
                .andExpect(status().isOk()).andReturn());
        String inscritos = corpoDe(mvc.perform(inscritosDe(sessaoDe(dona), o3).param("sort", valores))
                .andExpect(status().isOk()).andReturn());

        List<Number> idsMinhas = JsonPath.read(minhas, "$.conteudo[*].id");
        assertThat(idsMinhas.stream().map(Number::longValue).toList()).containsExactly(daMariaEmO4, daMariaEmO3);
        List<Number> idsInscritos = JsonPath.read(inscritos, "$.inscricoes.conteudo[*].id");
        assertThat(idsInscritos.stream().map(Number::longValue).toList()).containsExactly(daMariaEmO3, daAna, doJoao);
        assertThat(minhas + inscritos).doesNotContain("dataNascimento", "1970-01-01", "2000-12-31");
    }

    @Test
    @DisplayName("RF-16 / CA-3: com oportunidadeId, Minhas inscrições traz só a inscrição da pessoa naquela oportunidade, ou nenhuma")
    void listarMinhas_deveFiltrarPelaOportunidade() throws Exception {
        long o4 = inserirOportunidade(organizacao, "Oficina de currículo", hoje.plusDays(20), 10);
        long naO3 = inscricaoDaMaria("PENDENTE");
        inscrever(maria, o4, "PENDENTE", null, "2026-11-29 10:00:00");
        inscrever(joao, o3, "PENDENTE", null, "2026-11-30 10:00:00");

        mvc.perform(minhas(sessaoDe(maria)).param("oportunidadeId", String.valueOf(o3)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(1))
                .andExpect(jsonPath("$.conteudo[0].id").value(naO3));
        long semInscricao = inserirOportunidade(organizacao, "Oficina de leitura", hoje.plusDays(20), 10);
        mvc.perform(minhas(sessaoDe(maria)).param("oportunidadeId", String.valueOf(semInscricao)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(0));
    }

    @Test
    @DisplayName("RS-16, RS-23: oportunidadeId que não é número em Minhas inscrições responde 400 em campos.oportunidadeId")
    void listarMinhas_deveResponder400_quandoOportunidadeIdNaoENumero() throws Exception {
        mvc.perform(minhas(sessaoDe(maria)).param("oportunidadeId", "abc"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.oportunidadeId").value(VALOR_INVALIDO));
    }

    // ---------- editar a mensagem (UC-23, endpoint 28) ----------

    @Test
    @DisplayName("RF-21 / CA-1: editar a mensagem da inscrição PENDENTE responde 200, e a organização vê a nova mensagem")
    void atualizarMensagem_deveResponder200EAOrganizacaoVerANova() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");

        mvc.perform(editarMensagem(sessaoDe(maria), id, corpoDeMensagem("Posso participar à tarde.")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.mensagem").value("Posso participar à tarde."))
                .andExpect(jsonPath("$.status").value("PENDENTE"));

        mvc.perform(inscritosDe(sessaoDe(dona), o3))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inscricoes.conteudo[0].mensagem").value("Posso participar à tarde."));
    }

    @Test
    @DisplayName("RS-12: status no corpo da edição da mensagem é ignorado")
    void atualizarMensagem_deveIgnorarStatusNoCorpo() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        Map<String, Object> corpo = corpoDeMensagem("Posso participar à tarde.");
        corpo.put("status", "ACEITA");
        corpo.put("usuarioId", joao);

        mvc.perform(editarMensagem(sessaoDe(maria), id, corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDENTE"));

        assertThat(linha(id).get("status")).isEqualTo("PENDENTE");
        assertThat(((Number) linha(id).get("usuario_id")).longValue()).isEqualTo(maria);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"ACEITA", "RECUSADA"})
    @DisplayName("RF-21 / CA-2: a inscrição ACEITA ou RECUSADA responde 409 e a mensagem não muda")
    void atualizarMensagem_deveResponder409_quandoNaoPendente(String status) throws Exception {
        long id = inscricaoDaMaria(status);

        mvc.perform(editarMensagem(sessaoDe(maria), id, corpoDeMensagem("Posso participar à tarde.")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_SO_PENDENTE));

        assertThat(linha(id).get("mensagem")).isEqualTo(MENSAGEM_DA_MARIA);
    }

    @Test
    @DisplayName("RF-21 / CA-4: a inscrição PENDENTE em oportunidade indisponível responde 409 e a mensagem não muda")
    void atualizarMensagem_deveResponder409_quandoOportunidadeIndisponivel() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        jdbc.update("UPDATE organizacao SET status = 'REJEITADA' WHERE id = ?", organizacao);

        mvc.perform(editarMensagem(sessaoDe(maria), id, corpoDeMensagem("Posso participar à tarde.")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_INDISPONIVEL));

        assertThat(linha(id).get("mensagem")).isEqualTo(MENSAGEM_DA_MARIA);
    }

    @Test
    @DisplayName("RS-11: responde 403 quando a inscrição é de outra pessoa, e nada muda (RF-21 / CA-5)")
    void atualizarMensagem_deveResponder403_quandoInscricaoDeOutraPessoa() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");

        mvc.perform(editarMensagem(sessaoDe(joao), id, corpoDeMensagem("Mensagem trocada pelo João.")))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(linha(id).get("mensagem")).isEqualTo(MENSAGEM_DA_MARIA);
    }

    @Test
    @DisplayName("RF-21 / CA-6: editar a mensagem de inscrição inexistente responde 404 e nenhuma inscrição muda")
    void atualizarMensagem_deveResponder404_quandoInscricaoInexistente() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        // a mesma rota edita a inscrição que existe: o 404 abaixo é da inscrição, não da rota
        mvc.perform(editarMensagem(sessaoDe(maria), id, corpoDeMensagem("Posso participar à tarde."))).andExpect(status().isOk());

        mvc.perform(editarMensagem(sessaoDe(maria), ID_INEXISTENTE, corpoDeMensagem("Outra mensagem.")))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(linha(id).get("mensagem")).isEqualTo("Posso participar à tarde.");
    }

    // ---------- cancelar (UC-24, endpoint 29) ----------

    @Test
    @DisplayName("RF-22 / CA-1: cancelar responde 204, e a inscrição some para a pessoa e para a organização")
    void cancelar_deveResponder204EAInscricaoSumir() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");

        mvc.perform(cancelar(sessaoDe(maria), id)).andExpect(status().isNoContent());

        assertThat(contarInscricoes()).isZero();
        mvc.perform(minhas(sessaoDe(maria))).andExpect(status().isOk()).andExpect(jsonPath("$.totalElementos").value(0));
        String inscritos = corpoDe(mvc.perform(inscritosDe(sessaoDe(dona), o3))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inscricoes.totalElementos").value(0))
                .andReturn());
        assertThat(inscritos).doesNotContain("maria@exemplo.com", "Maria Souza");
    }

    @Test
    @DisplayName("RF-22 / CA-3: cancelar uma inscrição aceita libera a vaga, e a organização aceita outra")
    void cancelar_deveLiberarAVaga_quandoInscricaoAceita() throws Exception {
        long umaVaga = inserirOportunidade(organizacao, "Oficina de currículo", hoje.plusDays(20), 1);
        long daMaria = inscrever(maria, umaVaga, "ACEITA", null, "2026-11-28 10:00:00");
        long doJoao = inscrever(joao, umaVaga, "PENDENTE", null, "2026-11-29 10:00:00");
        mvc.perform(alterarStatus(sessaoDe(dona), doJoao, "ACEITA")).andExpect(status().isConflict());

        mvc.perform(cancelar(sessaoDe(maria), daMaria)).andExpect(status().isNoContent());

        mvc.perform(alterarStatus(sessaoDe(dona), doJoao, "ACEITA"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACEITA"));
    }

    @Test
    @DisplayName("RS-11: responde 403 quando a inscrição é de outra pessoa, e ela continua existindo (RF-22 / CA-4)")
    void cancelar_deveResponder403_quandoInscricaoDeOutraPessoa() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");

        mvc.perform(cancelar(sessaoDe(joao), id))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarInscricoes()).isEqualTo(1L);
    }

    @Test
    @DisplayName("RF-22 / CA-5, CA-8: cancelar de novo a inscrição já cancelada responde 404, como a inexistente")
    void cancelar_deveResponder404_quandoJaCanceladaOuInexistente() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        mvc.perform(cancelar(sessaoDe(maria), id)).andExpect(status().isNoContent());

        mvc.perform(cancelar(sessaoDe(maria), id))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        mvc.perform(cancelar(sessaoDe(maria), ID_INEXISTENTE)).andExpect(status().isNotFound());
    }

    // ---------- inscrições de uma oportunidade (UC-19, endpoint 30) ----------

    @Test
    @DisplayName("RF-23 / CA-6, RS-22: a resposta traz vagas, vagasPreenchidas e inscricoes no formato de página, só com nome, e-mail, mensagem, data e status")
    void listarPorOportunidade_deveTrazerAsVagasEOsInscritosSoComOsCincoDados() throws Exception {
        long dia28 = inscrever(maria, o3, "ACEITA", MENSAGEM_DA_MARIA, "2026-11-28 10:00:00");
        long dia30 = inscrever(joao, o3, "ACEITA", null, "2026-11-30 10:00:00");
        long ana = inserirUsuario("Ana Paz", "ana@exemplo.com", "CIDADAO");
        long dia29 = inscrever(ana, o3, "PENDENTE", null, "2026-11-29 10:00:00");

        String corpo = corpoDe(mvc.perform(inscritosDe(sessaoDe(dona), o3).param("sort", "criadoEm,desc").param("size", "100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vagas").value(30))
                .andExpect(jsonPath("$.vagasPreenchidas").value(2))
                .andExpect(jsonPath("$.inscricoes.totalElementos").value(3))
                .andExpect(jsonPath("$.inscricoes.tamanho").value(50))
                .andExpect(jsonPath("$.inscricoes.conteudo[0].nome").value("Maria Souza"))
                .andExpect(jsonPath("$.inscricoes.conteudo[0].email").value("maria@exemplo.com"))
                .andExpect(jsonPath("$.inscricoes.conteudo[0].mensagem").value(MENSAGEM_DA_MARIA))
                .andExpect(jsonPath("$.inscricoes.conteudo[0].status").value("ACEITA"))
                .andExpect(jsonPath("$.inscricoes.conteudo[0].criadoEm").value(startsWith("2026-11-28T10:00")))
                .andReturn());

        // RF-23 / CA-7: ordem de chegada, com o sort do cliente ignorado (RS-26)
        List<Number> ids = JsonPath.read(corpo, "$.inscricoes.conteudo[*].id");
        assertThat(ids.stream().map(Number::longValue).toList()).containsExactly(dia28, dia29, dia30);
        Map<String, Object> raiz = JsonPath.read(corpo, "$");
        assertThat(raiz.keySet()).containsExactlyInAnyOrder("vagas", "vagasPreenchidas", "inscricoes", "cidadeForaDaLista");
        Map<String, Object> pagina = JsonPath.read(corpo, "$.inscricoes");
        assertThat(pagina.keySet()).containsExactlyInAnyOrder("conteudo", "pagina", "tamanho", "totalElementos", "totalPaginas");
        Map<String, Object> inscrito = JsonPath.read(corpo, "$.inscricoes.conteudo[0]");
        assertThat(inscrito.keySet()).isSubsetOf("id", "nome", "email", "mensagem", "status", "criadoEm");
        assertThat(corpo).doesNotContain("1990-05-10", "dataNascimento", "senha", "perfil", "CIDADAO", "x".repeat(60));
    }

    @Test
    @DisplayName("RF-23 / CA-6, CA-3: sem inscrições, vagasPreenchidas é zero e a página vem vazia")
    void listarPorOportunidade_deveTrazerZero_quandoSemInscricoes() throws Exception {
        mvc.perform(inscritosDe(sessaoDe(dona), o3))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vagas").value(30))
                .andExpect(jsonPath("$.vagasPreenchidas").value(0))
                .andExpect(jsonPath("$.inscricoes.conteudo").isEmpty())
                .andExpect(jsonPath("$.inscricoes.totalElementos").value(0));
    }

    @ParameterizedTest(name = "{0}: {1}")
    @MethodSource("semAcessoAosInscritos")
    @DisplayName("RS-11, RS-13: o 403 e o 404 não trazem vagas nem inscritos (RF-23 / CA-2, CA-4, CA-5)")
    void listarPorOportunidade_naoDeveTrazerVagasNemInscritos_quandoSemAcesso(String caso, int esperado) throws Exception {
        inscricaoDaMaria("ACEITA");
        inscrever(joao, o3, "PENDENTE", "Mensagem do João.", "2026-11-29 10:00:00");
        // antes da mudança, a dona aprovada lê: a recusa abaixo é do caso, não da rota
        mvc.perform(inscritosDe(sessaoDe(dona), o3)).andExpect(status().isOk());
        long quemPede = dona;
        Object oportunidade = o3;
        switch (caso) {
            case "outra organização" -> {
                quemPede = inserirUsuario("Outra Responsável", "aurora@exemplo.com", "ORGANIZACAO");
                inserirOrganizacao(quemPede, "Associação Nova Aurora", "APROVADA");
            }
            case "dona REJEITADA" -> jdbc.update("UPDATE organizacao SET status = 'REJEITADA' WHERE id = ?", organizacao);
            case "dona PENDENTE" -> jdbc.update("UPDATE organizacao SET status = 'PENDENTE' WHERE id = ?", organizacao);
            case "removida" -> jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", o3);
            default -> oportunidade = ID_INEXISTENTE;
        }

        String corpo = corpoDe(mvc.perform(inscritosDe(sessaoDe(quemPede), oportunidade))
                .andExpect(status().is(esperado))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.vagas").doesNotExist())
                .andExpect(jsonPath("$.vagasPreenchidas").doesNotExist())
                .andExpect(jsonPath("$.inscricoes").doesNotExist())
                .andReturn());

        assertThat(corpo).doesNotContain("Maria Souza", "maria@exemplo.com", "João Lima", "joao@exemplo.com", MENSAGEM_DA_MARIA);
    }

    static Stream<Arguments> semAcessoAosInscritos() {
        return Stream.of(
                Arguments.of("outra organização", 403),
                Arguments.of("dona REJEITADA", 403),
                Arguments.of("dona PENDENTE", 403),
                Arguments.of("removida", 404),
                Arguments.of("inexistente", 404));
    }

    @Test
    @DisplayName("RS-16, RS-23: oportunidadeId ausente ou que não é número na lista de inscritos responde 400")
    void listarPorOportunidade_deveResponder400_quandoOportunidadeIdAusenteOuInvalido() throws Exception {
        mvc.perform(get("/api/inscricoes").cookie(sessaoDe(dona)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        mvc.perform(inscritosDe(sessaoDe(dona), "abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.oportunidadeId").value(VALOR_INVALIDO));
    }

    // ---------- aceitar e recusar (UC-20, endpoint 31) ----------

    @Test
    @DisplayName("RF-24 / CA-1, RF-20 / CA-4: aceitar responde 200 com o inscrito ACEITA, e a pessoa vê ACEITA em Minhas inscrições")
    void alterarStatus_deveAceitarEAPessoaVer() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");

        String corpo = corpoDe(mvc.perform(alterarStatus(sessaoDe(dona), id, "ACEITA"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.status").value("ACEITA"))
                .andExpect(jsonPath("$.nome").value("Maria Souza"))
                .andReturn());

        assertThat(linha(id).get("status")).isEqualTo("ACEITA");
        Map<String, Object> inscrito = JsonPath.read(corpo, "$");
        assertThat(inscrito.keySet()).isSubsetOf("id", "nome", "email", "mensagem", "status", "criadoEm");
        mvc.perform(minhas(sessaoDe(maria))).andExpect(jsonPath("$.conteudo[0].status").value("ACEITA"));
    }

    @Test
    @DisplayName("RF-24 / CA-2: recusar a inscrição PENDENTE responde 200 e grava RECUSADA")
    void alterarStatus_deveRecusar() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");

        mvc.perform(alterarStatus(sessaoDe(dona), id, "RECUSADA"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RECUSADA"));

        assertThat(linha(id).get("status")).isEqualTo("RECUSADA");
    }

    @Test
    @DisplayName("RF-24 / CA-3, CA-4: com as vagas preenchidas, aceitar responde 409 e a segunda continua PENDENTE; recusar a primeira e aceitar a segunda respondem 200")
    void alterarStatus_deveRespeitarAsVagas() throws Exception {
        long umaVaga = inserirOportunidade(organizacao, "Oficina de currículo", hoje.plusDays(20), 1);
        long primeira = inscrever(maria, umaVaga, "ACEITA", null, "2026-11-28 10:00:00");
        long segunda = inscrever(joao, umaVaga, "PENDENTE", null, "2026-11-29 10:00:00");

        mvc.perform(alterarStatus(sessaoDe(dona), segunda, "ACEITA"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_SEM_VAGA));
        assertThat(linha(segunda).get("status")).isEqualTo("PENDENTE");

        mvc.perform(alterarStatus(sessaoDe(dona), primeira, "RECUSADA")).andExpect(status().isOk());
        mvc.perform(alterarStatus(sessaoDe(dona), segunda, "ACEITA")).andExpect(status().isOk());
        assertThat(linha(primeira).get("status")).isEqualTo("RECUSADA");
        assertThat(linha(segunda).get("status")).isEqualTo("ACEITA");
    }

    @ParameterizedTest(name = "status {0}")
    @ValueSource(strings = {"PENDENTE", "XYZ", "ausente"})
    @DisplayName("RF-24 / CA-5, RS-16: o status PENDENTE, XYZ ou ausente responde 400 em campos.status e o status não muda")
    void alterarStatus_deveResponder400_quandoStatusInvalido(String novoStatus) throws Exception {
        long id = inscricaoDaMaria("ACEITA");

        mvc.perform(alterarStatus(sessaoDe(dona), id, "ausente".equals(novoStatus) ? null : novoStatus))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.status").exists());

        assertThat(linha(id).get("status")).isEqualTo("ACEITA");
    }

    @Test
    @DisplayName("RS-11: responde 403 quando a inscrição é de oportunidade de outra organização, e o status não muda (RF-24 / CA-6)")
    void alterarStatus_deveResponder403_quandoOportunidadeDeOutraOrganizacao() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        long outra = inserirUsuario("Outra Responsável", "aurora@exemplo.com", "ORGANIZACAO");
        inserirOrganizacao(outra, "Associação Nova Aurora", "APROVADA");

        mvc.perform(alterarStatus(sessaoDe(outra), id, "ACEITA"))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(linha(id).get("status")).isEqualTo("PENDENTE");
    }

    @ParameterizedTest(name = "organização {0}, {1}")
    @MethodSource("organizacaoNaoAprovadaEDecisao")
    @DisplayName("RS-13: organização dona PENDENTE ou REJEITADA recebe 403 ao aceitar ou recusar, e o status continua PENDENTE (RF-24 / CA-7)")
    void alterarStatus_deveResponder403_quandoOrganizacaoNaoAprovada(String statusDaOrganizacao, String novoStatus) throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        jdbc.update("UPDATE organizacao SET status = ? WHERE id = ?", statusDaOrganizacao, organizacao);

        mvc.perform(alterarStatus(sessaoDe(dona), id, novoStatus)).andExpect(status().isForbidden());

        assertThat(linha(id).get("status")).isEqualTo("PENDENTE");
    }

    static Stream<Arguments> organizacaoNaoAprovadaEDecisao() {
        return Stream.of(Arguments.of("PENDENTE", "ACEITA"), Arguments.of("PENDENTE", "RECUSADA"),
                Arguments.of("REJEITADA", "ACEITA"), Arguments.of("REJEITADA", "RECUSADA"));
    }

    @Test
    @DisplayName("RF-24 / CA-8: a inscrição de oportunidade removida responde 404 e o status continua PENDENTE")
    void alterarStatus_deveResponder404_quandoOportunidadeRemovida() throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        // a mesma rota aceita na oportunidade disponível: o 404 abaixo é da removida, não da rota
        long disponivel = inserirOportunidade(organizacao, "Oficina de leitura", hoje.plusDays(30), 10);
        long doJoao = inscrever(joao, disponivel, "PENDENTE", null, "2026-11-29 10:00:00");
        mvc.perform(alterarStatus(sessaoDe(dona), doJoao, "ACEITA")).andExpect(status().isOk());
        jdbc.update("UPDATE oportunidade SET removida = true WHERE id = ?", o3);

        mvc.perform(alterarStatus(sessaoDe(dona), id, "ACEITA"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(linha(id).get("status")).isEqualTo("PENDENTE");
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"ACEITA", "RECUSADA"})
    @DisplayName("RS-23, RF-22 / CA-1: aceitar ou recusar inscrição que a pessoa cancelou responde 404, não 500")
    void alterarStatus_deveResponder404_quandoInscricaoCancelada(String novoStatus) throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        mvc.perform(cancelar(sessaoDe(maria), id)).andExpect(status().isNoContent());

        mvc.perform(alterarStatus(sessaoDe(dona), id, novoStatus))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarInscricoes()).isZero();
    }

    // ---------- perfil, sessão e CSRF (RS-06, RS-08, RS-09, RS-10) ----------

    static Stream<Arguments> quemNaoPodeEscrever() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("POST /api/inscricoes", "PUT /api/inscricoes/{id}", "DELETE /api/inscricoes/{id}")) {
            casos.add(Arguments.of(operacao, "ORGANIZACAO", 403));
            casos.add(Arguments.of(operacao, "ADMIN", 403));
            casos.add(Arguments.of(operacao, "sem sessão", 401));
            casos.add(Arguments.of(operacao, "sessão inválida", 401));
            casos.add(Arguments.of(operacao, "cidadão sem token CSRF", 403));
        }
        String status = "PUT /api/inscricoes/{id}/status";
        casos.add(Arguments.of(status, "CIDADAO", 403));
        casos.add(Arguments.of(status, "ADMIN", 403));
        casos.add(Arguments.of(status, "sem sessão", 401));
        casos.add(Arguments.of(status, "sessão inválida", 401));
        casos.add(Arguments.of(status, "dona sem token CSRF", 403));
        return casos.build();
    }

    @ParameterizedTest(name = "{0} com {1}: {2}")
    @MethodSource("quemNaoPodeEscrever")
    @DisplayName("RS-10, RS-08, RS-09: perfil errado, sem sessão ou sem token CSRF não inscreve, não edita a mensagem, não cancela nem altera o status")
    void escrita_deveSerRecusada_quandoPerfilErradoSemSessaoOuSemCsrf(String operacao, String quem, int esperado) throws Exception {
        long id = inscricaoDaMaria("PENDENTE");
        MockHttpServletRequestBuilder pedido = switch (operacao) {
            case "POST /api/inscricoes" -> post("/api/inscricoes").contentType(MediaType.APPLICATION_JSON)
                    .content(json(corpoDeInscricao(o3, "Quero participar.")));
            case "PUT /api/inscricoes/{id}" -> put("/api/inscricoes/{id}", id).contentType(MediaType.APPLICATION_JSON)
                    .content(json(corpoDeMensagem("Mensagem trocada.")));
            case "DELETE /api/inscricoes/{id}" -> delete("/api/inscricoes/{id}", id);
            default -> put("/api/inscricoes/{id}/status", id).contentType(MediaType.APPLICATION_JSON)
                    .content(json(corpoDeStatus("ACEITA")));
        };
        // no POST, quem tenta é o João, que ainda não está inscrito; nas outras, a dona de cada recurso
        long cidadao = operacao.startsWith("POST") ? joao : maria;
        switch (quem) {
            case "ORGANIZACAO" -> pedido.cookie(sessaoDe(dona)).with(comTokenCsrf());
            case "CIDADAO" -> pedido.cookie(sessaoDe(maria)).with(comTokenCsrf());
            case "ADMIN" -> pedido.cookie(sessaoDe(inserirUsuario("Carla Admin", "carla.admin@exemplo.com", "ADMIN")))
                    .with(comTokenCsrf());
            case "sem sessão" -> pedido.with(comTokenCsrf());
            case "sessão inválida" -> pedido.cookie(new Cookie(COOKIE_DE_SESSAO, "nao.e.um.token")).with(comTokenCsrf());
            case "cidadão sem token CSRF" -> pedido.cookie(sessaoDe(cidadao));
            default -> pedido.cookie(sessaoDe(dona));
        }

        mvc.perform(pedido)
                .andExpect(status().is(esperado))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarInscricoes()).isEqualTo(1L);
        assertThat(linha(id).get("mensagem")).isEqualTo(MENSAGEM_DA_MARIA);
        assertThat(linha(id).get("status")).isEqualTo("PENDENTE");
    }

    @Test
    @DisplayName("RS-09, RS-10: as duas listas de inscrições exigem sessão e o perfil de cada uma")
    void listas_devemExigirSessaoEOPerfilDeCadaUma() throws Exception {
        inscricaoDaMaria("PENDENTE");
        Cookie admin = sessaoDe(inserirUsuario("Carla Admin", "carla.admin@exemplo.com", "ADMIN"));
        Cookie invalida = new Cookie(COOKIE_DE_SESSAO, "nao.e.um.token");

        List<MvcResult> respostas = List.of(
                mvc.perform(get("/api/inscricoes/minhas")).andExpect(status().isUnauthorized()).andReturn(),
                mvc.perform(minhas(invalida)).andExpect(status().isUnauthorized()).andReturn(),
                mvc.perform(minhas(sessaoDe(dona))).andExpect(status().isForbidden()).andReturn(),
                mvc.perform(minhas(admin)).andExpect(status().isForbidden()).andReturn(),
                mvc.perform(get("/api/inscricoes").param("oportunidadeId", String.valueOf(o3)))
                        .andExpect(status().isUnauthorized()).andReturn(),
                mvc.perform(inscritosDe(invalida, o3)).andExpect(status().isUnauthorized()).andReturn(),
                mvc.perform(inscritosDe(sessaoDe(maria), o3)).andExpect(status().isForbidden()).andReturn(),
                mvc.perform(inscritosDe(admin, o3)).andExpect(status().isForbidden()).andReturn());

        for (MvcResult resposta : respostas) {
            assertThat(resposta.getResponse().getContentType()).contains("application/problem+json");
            assertThat(corpoDe(resposta)).doesNotContain("maria@exemplo.com", MENSAGEM_DA_MARIA);
        }
    }

    @Test
    @DisplayName("RS-06: cidadão desativado depois de entrar não inscreve: o token válido responde 401")
    void criar_deveResponder401_quandoUsuarioDesativado() throws Exception {
        Cookie sessao = sessaoDe(maria);
        // o cidadão ativo inscreve pela mesma rota: o 401 abaixo é da desativação
        mvc.perform(inscreverPela(sessaoDe(joao), corpoDeInscricao(o3, null))).andExpect(status().isCreated());
        jdbc.update("UPDATE usuario SET ativo = false WHERE id = ?", maria);

        mvc.perform(inscreverPela(sessao, corpoDeInscricao(o3, null))).andExpect(status().isUnauthorized());

        assertThat(contarInscricoes()).isEqualTo(1L);
    }
}
