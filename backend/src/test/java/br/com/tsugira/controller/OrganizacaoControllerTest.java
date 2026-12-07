package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

import jakarta.servlet.http.Cookie;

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
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.service.TokenService;

/**
 * Endpoints de organização de 05-arquitetura.md (fatia 2), pela aplicação inteira, com a cadeia de
 * segurança ativa e o schema tsugira_test (UC-02, UC-13, UC-14, UC-25, UC-26, UC-27, UC-43, UC-44).
 */
@ExtendWith(OutputCaptureExtension.class)
class OrganizacaoControllerTest extends TesteDeIntegracao {

    private static final String SENHA = "Tsugira#2026a";
    private static final String DESCRICAO = "Oficinas gratuitas de leitura e escrita.";
    private static final String DESCRICAO_ANTIGA = "Descrição antiga da organização, com texto suficiente.";
    private static final String LINK_ANTIGO = "https://antigo.exemplo.org";
    private static final String MOTIVO = "Atuação fora do escopo da plataforma.";
    private static final String MENSAGEM_IDADE = "É preciso ter 18 anos ou mais para se cadastrar.";
    private static final String MENSAGEM_IDADE_MAXIMA = "A data indica mais de 120 anos. Confira o ano de nascimento.";
    private static final String MENSAGEM_ACEITE = "Para criar a conta, marque que você leu o aviso de privacidade.";
    private static final String MENSAGEM_COMPOSICAO = "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.";
    private static final String MENSAGEM_NOME_BLOQUEADO = "O nome não pode ser alterado depois da aprovação.";
    private static final String MENSAGEM_SEM_MOTIVO = "Informe o motivo da rejeição.";
    private static final String MENSAGEM_LINK_HTTP = "Endereços com http:// não são aceitos. Use um que comece com https://.";
    private static final String MENSAGEM_LINK_INVALIDO = "Digite um endereço válido, como https://exemplo.org.";
    private static final long ID_INEXISTENTE = 999_999_999L;
    private static final String OBSERVACAO = "Telefone e e-mail conferidos com a coordenadora.";
    private static final String MENSAGEM_SEM_CONFERENCIA = "Marque pelo menos um item conferido.";
    private static final String MENSAGEM_FORA_DA_LISTA = "Escolha uma das opções da lista.";
    private static final String MENSAGEM_SEM_OBSERVACAO = "Escreva uma observação sobre a aprovação.";
    private static final String MENSAGEM_TAMANHO_OBSERVACAO = "A observação deve ter de 10 a 500 caracteres.";
    private static final String MENSAGEM_SEM_VERSAO = "Informe a versão dos dados conferidos.";
    private static final String MENSAGEM_VERSAO = "Os dados da organização mudaram. Confira de novo.";
    private static final String MENSAGEM_JA_ANALISADA = "Esta organização já foi analisada.";
    /** Marca, nos casos parametrizados, o campo que não vai no corpo. */
    private static final Object AUSENTE = new Object();

    @Autowired
    private TokenService tokenService;

    // ---------- montagem dos dados (fictícios) ----------

    private record Decisao(String decisao, String motivo, long autorId, LocalDateTime decididoEm) {
    }

    private static Map<String, Object> dadosDaOrganizacao(String nome) {
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("nome", nome);
        dados.put("descricao", DESCRICAO);
        dados.put("cidade", "Recife");
        dados.put("uf", "PE");
        dados.put("link", "https://exemplo.org");
        return dados;
    }

    private static Map<String, Object> cadastroDaOrganizacao() {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("responsavel", corpoDeCadastro("Maria Souza", "maria@exemplo.com", SENHA, "1990-05-10"));
        corpo.put("organizacao", dadosDaOrganizacao("Coletivo Travessia"));
        return corpo;
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> parte(Map<String, Object> corpo, String chave) {
        return (Map<String, Object>) corpo.get(chave);
    }

    private LocalDate hoje() {
        return LocalDate.now(relogio);
    }

    /** Conta gravada direto no banco; a senha não é usada, porque a sessão vem do TokenService. */
    private long inserirUsuario(String email, String perfil) {
        return inserirUsuario("Pessoa Fictícia", email, perfil);
    }

    private long inserirUsuario(String nome, String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES (?, ?, ?, ?, ?, true, NOW())",
                nome, email, "x".repeat(60), "ADMIN".equals(perfil) ? null : "1990-05-10", perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    /** usuarioId nulo é a organização cujo responsável excluiu a conta (ADR-014). */
    private long inserirOrganizacao(Long usuarioId, String nome, String status, String motivoRejeicao) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, ?, ?, 'Olinda', 'PE', ?, ?, ?, NOW())",
                usuarioId, nome, DESCRICAO_ANTIGA, LINK_ANTIGO, status, motivoRejeicao);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    private Cookie sessaoDe(long usuarioId) {
        return new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(usuarioId).getValue());
    }

    private Cookie sessaoDoAdmin() {
        return sessaoDe(inserirUsuario("ana.admin@exemplo.com", "ADMIN"));
    }

    private Map<String, Object> organizacaoNoBanco(long id) {
        return jdbc.queryForMap("SELECT * FROM organizacao WHERE id = ?", id);
    }

    private long contarOrganizacoes() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM organizacao", Long.class);
    }

    private long contarDecisoes() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM decisao_organizacao", Long.class);
    }

    private long contarConferencias() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM decisao_conferencia", Long.class);
    }

    /** A decisão mais recente gravada para a organização, com todas as colunas. */
    private Map<String, Object> ultimaDecisaoNoBanco(long organizacaoId) {
        return jdbc.queryForMap("SELECT * FROM decisao_organizacao WHERE organizacao_id = ? ORDER BY id DESC LIMIT 1",
                organizacaoId);
    }

    private List<String> conferenciasDaUltimaDecisao(long organizacaoId) {
        return jdbc.queryForList("SELECT conferencia FROM decisao_conferencia WHERE decisao_id = "
                + "(SELECT MAX(id) FROM decisao_organizacao WHERE organizacao_id = ?) ORDER BY conferencia",
                String.class, organizacaoId);
    }

    /** Decisão gravada direto no banco, para os casos que a API não monta (organização sem responsável). */
    private void inserirDecisao(long organizacaoId, String decisao, String motivo, String observacao, long autorId,
            LocalDateTime decididoEm) {
        jdbc.update("INSERT INTO decisao_organizacao (organizacao_id, decisao, motivo, observacao, autor_id, decidido_em, "
                + "nome, descricao, cidade, uf, link) VALUES (?, ?, ?, ?, ?, ?, 'Grupo Sem Responsável', ?, 'Olinda', 'PE', ?)",
                organizacaoId, decisao, motivo, observacao, autorId, decididoEm, DESCRICAO_ANTIGA, LINK_ANTIGO);
    }

    private List<Decisao> historico(long organizacaoId) {
        return jdbc.query("SELECT decisao, motivo, autor_id, decidido_em FROM decisao_organizacao "
                + "WHERE organizacao_id = ? ORDER BY id",
                (rs, linha) -> new Decisao(rs.getString(1), rs.getString(2), rs.getLong(3),
                        rs.getObject(4, LocalDateTime.class)),
                organizacaoId);
    }

    private MockHttpServletRequestBuilder pedidoDeCadastro(Object corpo) {
        return post("/api/organizacoes").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder atualizarMinha(Cookie sessao, Object corpo) {
        return put("/api/organizacoes/minha").cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private MockHttpServletRequestBuilder rejeitar(Cookie sessao, long id, Object corpo) {
        return post("/api/organizacoes/{id}/rejeicao", id).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private static Map<String, Object> motivo(String texto) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("motivo", texto);
        return corpo;
    }

    /** Corpo do AprovacaoRequest (UC-26), com um item conferido. */
    private static Map<String, Object> aprovacao(long versao, String observacao, String... conferencias) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("conferencias", conferencias.length == 0 ? List.of("CONTATO") : Arrays.asList(conferencias));
        corpo.put("observacao", observacao);
        corpo.put("versao", versao);
        return corpo;
    }

    private static Map<String, Object> aprovacao(long versao) {
        return aprovacao(versao, OBSERVACAO);
    }

    private MockHttpServletRequestBuilder aprovar(Cookie sessao, long id, Object corpo) {
        return post("/api/organizacoes/{id}/aprovacao", id).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo));
    }

    private ResultActions consultarAnalise(Cookie sessao, long id) throws Exception {
        return mvc.perform(get("/api/organizacoes/{id}/analise", id).cookie(sessao));
    }

    /** A versão que o ADMIN vê na consulta de análise e devolve na aprovação (UC-44, UC-26). */
    private long versaoNaAnalise(Cookie admin, long id) throws Exception {
        MvcResult resultado = consultarAnalise(admin, id).andExpect(status().isOk()).andReturn();
        return ((Number) JsonPath.read(resultado.getResponse().getContentAsString(), "$.versao")).longValue();
    }

    /** O caminho da tela: consulta de análise e aprovação com a versão lida nela. */
    private void aprovarComAVersaoDaAnalise(Cookie admin, long id, String observacao, String... conferencias) throws Exception {
        mvc.perform(aprovar(admin, id, aprovacao(versaoNaAnalise(admin, id), observacao, conferencias)))
                .andExpect(status().isOk());
    }

    /** RF-07 / CA-4: a responsável regrava os mesmos dados e a REJEITADA volta a PENDENTE (a aprovação só parte dela, CA-34). */
    private void corrigirOsDados(long responsavel) throws Exception {
        Map<String, Object> mesmosDados = new LinkedHashMap<>();
        mesmosDados.put("nome", "Coletivo Travessia");
        mesmosDados.put("descricao", DESCRICAO_ANTIGA);
        mesmosDados.put("cidade", "Olinda");
        mesmosDados.put("uf", "PE");
        mesmosDados.put("link", LINK_ANTIGO);
        mvc.perform(atualizarMinha(sessaoDe(responsavel), mesmosDados))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDENTE"));
    }

    private ResultActions listarDecisoes(Cookie sessao, long id) throws Exception {
        return mvc.perform(get("/api/organizacoes/{id}/decisoes", id).cookie(sessao));
    }

    // ---------- POST /api/organizacoes (UC-02) ----------

    @Test
    @DisplayName("RF-03 / CA-1, RS-22, RS-31, RS-09: sem sessão, cadastro válido responde 201 só com dados da organização PENDENTE, sem senha nem data de nascimento")
    void cadastrar_deveResponder201ComOrganizacaoPendente_quandoValido() throws Exception {
        mvc.perform(pedidoDeCadastro(cadastroDaOrganizacao()))
                .andExpect(status().isCreated())
                .andExpect(header().doesNotExist(HttpHeaders.LOCATION))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.nome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$.descricao").value(DESCRICAO))
                .andExpect(jsonPath("$.cidade").value("Recife"))
                .andExpect(jsonPath("$.uf").value("PE"))
                .andExpect(jsonPath("$.link").value("https://exemplo.org"))
                .andExpect(jsonPath("$.status").value("PENDENTE"))
                .andExpect(jsonPath("$.criadoEm").exists())
                .andExpect(jsonPath("$.responsavel").doesNotExist())
                .andExpect(jsonPath("$.usuario").doesNotExist())
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.dataNascimento").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(content().string(not(containsString("1990-05-10"))))
                .andExpect(content().string(not(containsString("maria@exemplo.com"))))
                .andExpect(content().string(not(containsString("$2"))));

        Map<String, Object> usuario = jdbc.queryForMap("SELECT * FROM usuario WHERE email = 'maria@exemplo.com'");
        assertThat(usuario.get("perfil")).isEqualTo("ORGANIZACAO");
        Map<String, Object> organizacao = jdbc.queryForMap("SELECT * FROM organizacao");
        assertThat(organizacao.get("status")).isEqualTo("PENDENTE");
        assertThat(((Number) organizacao.get("usuario_id")).longValue()).isEqualTo(((Number) usuario.get("id")).longValue());
        assertThat(organizacao.get("link")).isEqualTo("https://exemplo.org");
        assertThat(organizacao.get("motivo_rejeicao")).isNull();
    }

    @Test
    @DisplayName("RS-01: o cadastro de organização grava a senha do responsável como hash BCrypt de custo 12")
    void cadastrar_deveGravarHashDeCusto12DoResponsavel() throws Exception {
        mvc.perform(pedidoDeCadastro(cadastroDaOrganizacao())).andExpect(status().isCreated());

        String hash = jdbc.queryForObject("SELECT senha FROM usuario WHERE email = 'maria@exemplo.com'", String.class);
        assertThat(hash.substring(0, 7)).isIn("$2a$12$", "$2b$12$", "$2y$12$");
        assertThat(new BCryptPasswordEncoder().matches(SENHA, hash)).isTrue();
    }

    @Test
    @DisplayName("RS-12: status e campos de controle no corpo são ignorados: a organização nasce PENDENTE")
    void cadastrar_deveIgnorarStatusDoCorpo() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "organizacao").put("status", "APROVADA");
        parte(corpo, "organizacao").put("motivoRejeicao", "Texto que o cliente não define.");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDENTE"))
                .andExpect(jsonPath("$.motivoRejeicao").doesNotExist());

        assertThat(jdbc.queryForObject("SELECT status FROM organizacao", String.class)).isEqualTo("PENDENTE");
    }

    @Test
    @DisplayName("RF-03 / CA-2, RS-16: descrição de 10 caracteres e UF XX respondem 400 nos dois campos, com o caminho completo, e nada é criado")
    void cadastrar_deveResponder400NosDoisCampos_quandoDescricaoCurtaEUfInvalida() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "organizacao").put("descricao", "Dez letras");
        parte(corpo, "organizacao").put("uf", "XX");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos['organizacao.descricao']").exists())
                .andExpect(jsonPath("$.campos['organizacao.uf']").exists());

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RS-16: corpo sem a parte organizacao responde 400 e nada é criado")
    void cadastrar_deveResponder400_quandoSemOrganizacao() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        corpo.remove("organizacao");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.organizacao").exists());

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    /** Um valor abaixo do mínimo e um acima do máximo de cada texto da organização (RS-16). */
    static Stream<Arguments> textosForaDoTamanho() {
        return Stream.of(
                Arguments.of("nome", 1),
                Arguments.of("nome", 121),
                Arguments.of("descricao", 1001),
                Arguments.of("cidade", 1),
                Arguments.of("cidade", 81));
    }

    @ParameterizedTest(name = "{0} com {1} caracteres")
    @MethodSource("textosForaDoTamanho")
    @DisplayName("RS-16: no cadastro, texto da organização fora do tamanho responde 400 no campo e nada é criado")
    void cadastrar_deveResponder400NoCampo_quandoTextoForaDoTamanho(String campo, int tamanho) throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "organizacao").put(campo, "a".repeat(tamanho));

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos['organizacao." + campo + "']").exists());

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RF-03 / CA-4, RS-23: e-mail já cadastrado responde 409 em problem+json e nenhuma organização é criada")
    void cadastrar_deveResponder409_quandoEmailJaCadastrado() throws Exception {
        inserirUsuario("maria@exemplo.com", "CIDADAO");

        mvc.perform(pedidoDeCadastro(cadastroDaOrganizacao()))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Este e-mail já está cadastrado."));

        assertThat(contarUsuarios()).isEqualTo(1);
        assertThat(contarOrganizacoes()).isZero();
    }

    @ParameterizedTest(name = "aceitePrivacidade = {0}")
    @ValueSource(strings = {"falso", "ausente"})
    @DisplayName("RF-03 / CA-5, RS-31: cadastro sem o aceite responde 400 em responsavel.aceitePrivacidade e nada é criado")
    void cadastrar_deveResponder400_quandoSemAceite(String caso) throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        if (caso.equals("falso")) {
            parte(corpo, "responsavel").put("aceitePrivacidade", false);
        } else {
            parte(corpo, "responsavel").remove("aceitePrivacidade");
        }

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['responsavel.aceitePrivacidade']").value(MENSAGEM_ACEITE));

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RF-03 / CA-6, RS-12: perfil no topo do corpo responde 400 em campos.perfil e nada é criado")
    void cadastrar_deveResponder400_quandoPerfilNoTopoDoCorpo() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        corpo.put("perfil", "ADMIN");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.perfil").exists());

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RF-03 / CA-6, RS-12: perfil dentro de responsavel responde 400 em campos.responsavel.perfil e nada é criado")
    void cadastrar_deveResponder400_quandoPerfilNoResponsavel() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "responsavel").put("perfil", "ADMIN");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['responsavel.perfil']").exists());

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RF-02 / CA-5, RS-34: responsável que completa 18 anos amanhã recebe 400 em responsavel.dataNascimento e não são criados nem o usuário nem a organização")
    void cadastrar_deveResponder400_quandoResponsavelMenorDe18() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "responsavel").put("dataNascimento", hoje().minusYears(18).plusDays(1).toString());

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['responsavel.dataNascimento']").value(MENSAGEM_IDADE));

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RF-02 / CA-7, RS-34: responsável com data absurda (1202-08-20) recebe 400 em responsavel.dataNascimento e não são criados nem o usuário nem a organização")
    void cadastrar_deveResponder400_quandoResponsavelComDataAbsurda() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "responsavel").put("dataNascimento", "1202-08-20");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['responsavel.dataNascimento']").value("A data indica mais de 120 anos. Confira o ano de nascimento."));

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RF-02 / CA-5, RS-34: cadastro de organização de menor de 18 com e-mail já cadastrado responde 400, não 409")
    void cadastrar_deveResponder400NaIdade_quandoMenorDe18ComEmailJaCadastrado() throws Exception {
        inserirUsuario("maria@exemplo.com", "CIDADAO");
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "responsavel").put("dataNascimento", hoje().minusYears(18).plusDays(1).toString());

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['responsavel.dataNascimento']").value(MENSAGEM_IDADE))
                .andExpect(jsonPath("$.campos['responsavel.email']").doesNotExist());

        assertThat(contarUsuarios()).isEqualTo(1);
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RF-02 / CA-7, RS-34: responsável que completa 121 anos hoje recebe 400 em responsavel.dataNascimento e quem completa amanhã é aceito")
    void cadastrar_deveRecusar121AnosEAceitar120_noResponsavel() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "responsavel").put("dataNascimento", hoje().minusYears(121).toString());

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['responsavel.dataNascimento']").value(MENSAGEM_IDADE_MAXIMA));
        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();

        parte(corpo, "responsavel").put("dataNascimento", hoje().minusYears(121).plusDays(1).toString());

        mvc.perform(pedidoDeCadastro(corpo)).andExpect(status().isCreated());
        assertThat(contarUsuarios()).isEqualTo(1);
        assertThat(contarOrganizacoes()).isEqualTo(1);
    }

    static Stream<Arguments> datasExtremas() {
        return Stream.of(
                Arguments.of("+999999999-12-31", MENSAGEM_IDADE),
                Arguments.of("-999999999-01-01", MENSAGEM_IDADE_MAXIMA),
                Arguments.of("0999-12-31", MENSAGEM_IDADE_MAXIMA));
    }

    @ParameterizedTest(name = "nascimento {0}")
    @MethodSource("datasExtremas")
    @DisplayName("RF-02 / CA-8, RS-34: data de nascimento extrema responde 400, nunca 500, e nada é criado")
    void cadastrar_deveResponder400NoCampo_quandoDataExtrema(String nascimento, String mensagem) throws Exception {
        // e-mail já cadastrado: a idade vem antes e a recusa não diz que a conta existe (RR-2)
        inserirUsuario("maria@exemplo.com", "CIDADAO");
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "responsavel").put("dataNascimento", nascimento);

        MvcResult resultado = mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos['responsavel.dataNascimento']").value(mensagem))
                .andReturn();

        Map<String, Object> campos = JsonPath.read(resultado.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.campos");
        assertThat(campos).containsOnlyKeys("responsavel.dataNascimento");
        assertThat(contarUsuarios()).isEqualTo(1);
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RS-02: senha do responsável fora da regra responde 400 em responsavel.senha, com a mensagem do UC-01, e nada é criado")
    void cadastrar_deveResponder400_quandoSenhaDoResponsavelForaDaRegra() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "responsavel").put("senha", "Abcdefg1");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['responsavel.senha']").value(MENSAGEM_COMPOSICAO));

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    static Stream<String> linksInvalidos() {
        return Stream.of(
                "exemplo.org",
                "www.exemplo.org",
                "//exemplo.org",
                "javascript:alert(1)",
                "data:text/html,x",
                "https://",
                "https://javascript:alert(1)",
                "https://www.gov.br@site-falso.example",
                "https://meu site.org",
                "HTTPS://exemplo.org",
                "https://exemplo.org/" + "a".repeat(236)); // 256 caracteres
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("linksInvalidos")
    @DisplayName("RF-03 / CA-3, RS-21: responde 400 com a mensagem de endereço inválido em organizacao.link, sem completar, e nada é criado")
    void cadastrar_deveResponder400ComAMensagemDeEnderecoInvalido_quandoLinkInvalido(String link) throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "organizacao").put("link", link);

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['organizacao.link']").value(MENSAGEM_LINK_INVALIDO));

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RF-03 / CA-3, RS-21: responde 400 com a mensagem de http em organizacao.link e nada é criado")
    void cadastrar_deveResponder400ComAMensagemDeHttp_quandoLinkHttp() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "organizacao").put("link", "http://exemplo.org");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['organizacao.link']").value(MENSAGEM_LINK_HTTP));

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @ParameterizedTest(name = "link {0}")
    @ValueSource(strings = {"ausente", "vazio"})
    @DisplayName("RS-21, RNF-09 / CA-3: o link é opcional: cadastro sem link responde 201")
    void cadastrar_deveResponder201_quandoSemLink(String caso) throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        if (caso.equals("ausente")) {
            parte(corpo, "organizacao").remove("link");
        } else {
            parte(corpo, "organizacao").put("link", "");
        }

        mvc.perform(pedidoDeCadastro(corpo)).andExpect(status().isCreated());

        assertThat(contarOrganizacoes()).isEqualTo(1);
    }

    @Test
    @DisplayName("RS-08: cadastro sem o token CSRF responde 403 e nada é criado")
    void cadastrar_deveResponder403_quandoSemTokenCsrf() throws Exception {
        mvc.perform(post("/api/organizacoes").contentType(MediaType.APPLICATION_JSON).content(json(cadastroDaOrganizacao())))
                .andExpect(status().isForbidden());

        assertThat(contarUsuarios()).isZero();
        assertThat(contarOrganizacoes()).isZero();
    }

    @Test
    @DisplayName("RS-33: cadastro de organização aceito e recusado não escrevem dados pessoais do responsável no log")
    void cadastrar_naoDeveEscreverDadosPessoaisNoLog(CapturedOutput saida) throws Exception {
        Map<String, Object> aceito = cadastroDaOrganizacao();
        aceito.put("responsavel", corpoDeCadastro("Zuleica Registro", "zuleica.registro@exemplo.com", "Log#senha2026x", "1987-03-14"));
        Map<String, Object> recusado = cadastroDaOrganizacao();
        recusado.put("responsavel", corpoDeCadastro("Zuleica Recusada", "zuleica.recusada@exemplo.com", "Log#senha2026y",
                hoje().plusDays(3).toString()));

        mvc.perform(pedidoDeCadastro(aceito));
        mvc.perform(pedidoDeCadastro(recusado));

        assertThat(saida.getAll()).doesNotContain(
                "Zuleica Registro", "zuleica.registro@exemplo.com", "Log#senha2026x", "1987-03-14",
                "Zuleica Recusada", "zuleica.recusada@exemplo.com", "Log#senha2026y");
    }

    // ---------- GET /api/organizacoes/minha (UC-13) ----------

    @Test
    @DisplayName("RF-07 / CA-1, RF-08 / CA-4, RS-22: a organização REJEITADA vê nome, descrição, cidade, UF, link, status e motivo, sem dado do responsável")
    void buscarMinha_deveResponder200ComStatusEMotivo_quandoRejeitada() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "REJEITADA", "Descrição insuficiente para a análise.");

        mvc.perform(get("/api/organizacoes/minha").cookie(sessaoDe(responsavel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.nome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$.descricao").value(DESCRICAO_ANTIGA))
                .andExpect(jsonPath("$.cidade").value("Olinda"))
                .andExpect(jsonPath("$.uf").value("PE"))
                .andExpect(jsonPath("$.link").value(LINK_ANTIGO))
                .andExpect(jsonPath("$.status").value("REJEITADA"))
                .andExpect(jsonPath("$.motivoRejeicao").value("Descrição insuficiente para a análise."))
                .andExpect(content().string(not(containsString("maria@exemplo.com"))))
                .andExpect(content().string(not(containsString("1990-05-10"))));
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"PENDENTE", "APROVADA"})
    @DisplayName("RS-13, RF-11 / CA-9: ver o próprio perfil é permitido em qualquer status, com o status na resposta")
    void buscarMinha_deveResponder200_emQualquerStatus(String situacao) throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        inserirOrganizacao(responsavel, "Coletivo Travessia", situacao, null);

        mvc.perform(get("/api/organizacoes/minha").cookie(sessaoDe(responsavel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(situacao));
    }

    @Test
    @DisplayName("RS-11: a rota não recebe id; usuarioId e id na consulta são ignorados e volta a organização do usuário da sessão")
    void buscarMinha_deveIgnorarIdsDaConsulta() throws Exception {
        long maria = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long joao = inserirUsuario("joao@exemplo.com", "ORGANIZACAO");
        inserirOrganizacao(maria, "Coletivo Travessia", "PENDENTE", null);
        long daOutra = inserirOrganizacao(joao, "Associação Nova Aurora", "APROVADA", null);

        mvc.perform(get("/api/organizacoes/minha").cookie(sessaoDe(maria))
                .param("usuarioId", String.valueOf(joao)).param("id", String.valueOf(daOutra)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Coletivo Travessia"));
    }

    // ---------- PUT /api/organizacoes/minha (UC-14) ----------

    @Test
    @DisplayName("RF-07 / CA-2, RS-35: APROVADA com o mesmo nome altera a descrição, responde 200 e continua APROVADA")
    void atualizarMinha_deveResponder200EManterAprovada_quandoMesmoNome() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("Coletivo Travessia")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APROVADA"))
                .andExpect(jsonPath("$.descricao").value(DESCRICAO));

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("status")).isEqualTo("APROVADA");
        assertThat(gravada.get("descricao")).isEqualTo(DESCRICAO);
        assertThat(gravada.get("cidade")).isEqualTo("Recife");
    }

    @Test
    @DisplayName("RF-07 / CA-6, RS-35: APROVADA com outro nome responde 400 em campos.nome e nem o nome nem a descrição mudam")
    void atualizarMinha_deveResponder400NoNome_quandoAprovadaMudaONome() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("Associação Nova Aurora")))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.nome").value(MENSAGEM_NOME_BLOQUEADO));

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(gravada.get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(gravada.get("status")).isEqualTo("APROVADA");
    }

    @Test
    @DisplayName("RF-07 / CA-3, RS-15: REJEITADA que salva responde 200, volta para PENDENTE e o motivo é apagado")
    void atualizarMinha_deveVoltarParaPendente_quandoRejeitada() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "REJEITADA", "Descrição insuficiente para a análise.");

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("Coletivo Travessia")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDENTE"))
                .andExpect(jsonPath("$.motivoRejeicao").doesNotExist());

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("status")).isEqualTo("PENDENTE");
        assertThat(gravada.get("motivo_rejeicao")).isNull();
        assertThat(gravada.get("descricao")).isEqualTo(DESCRICAO);
    }

    @Test
    @DisplayName("RF-07 / CA-5, RS-12, RS-15: PENDENTE que envia status APROVADA continua PENDENTE; o nome pode mudar")
    void atualizarMinha_deveIgnorarStatusDoCorpo_quandoPendente() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Map<String, Object> corpo = dadosDaOrganizacao("Associação Nova Aurora");
        corpo.put("status", "APROVADA");

        mvc.perform(atualizarMinha(sessaoDe(responsavel), corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDENTE"))
                .andExpect(jsonPath("$.nome").value("Associação Nova Aurora"));

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("status")).isEqualTo("PENDENTE");
        assertThat(gravada.get("nome")).isEqualTo("Associação Nova Aurora");
        assertThat(contarDecisoes()).isZero();
    }

    @Test
    @DisplayName("RF-07 / CA-4, RS-16: edição com o nome vazio responde 400 em campos.nome e nada muda")
    void atualizarMinha_deveResponder400_quandoNomeVazio() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.nome").exists());

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(gravada.get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
    }

    @Test
    @DisplayName("RS-16: descrição de 19 caracteres e UF XX respondem 400 nos dois campos e nada muda")
    void atualizarMinha_deveResponder400_quandoDescricaoCurtaEUfInvalida() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Map<String, Object> corpo = dadosDaOrganizacao("Coletivo Travessia");
        corpo.put("descricao", "D".repeat(19));
        corpo.put("uf", "XX");

        mvc.perform(atualizarMinha(sessaoDe(responsavel), corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.descricao").exists())
                .andExpect(jsonPath("$.campos.uf").exists());

        assertThat(organizacaoNoBanco(id).get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
    }

    @ParameterizedTest(name = "{0} com {1} caracteres")
    @MethodSource("textosForaDoTamanho")
    @DisplayName("RS-16: na edição, texto da organização fora do tamanho responde 400 no campo e nada muda")
    void atualizarMinha_deveResponder400NoCampo_quandoTextoForaDoTamanho(String campo, int tamanho) throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Map<String, Object> corpo = dadosDaOrganizacao("Coletivo Travessia");
        corpo.put(campo, "a".repeat(tamanho));

        mvc.perform(atualizarMinha(sessaoDe(responsavel), corpo))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos." + campo).exists());

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(gravada.get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(gravada.get("cidade")).isEqualTo("Olinda");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @MethodSource("linksInvalidos")
    @DisplayName("RS-21: na edição, responde 400 com a mensagem de endereço inválido em campos.link e o link não muda")
    void atualizarMinha_deveResponder400ComAMensagemDeEnderecoInvalido_quandoLinkInvalido(String link) throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Map<String, Object> corpo = dadosDaOrganizacao("Coletivo Travessia");
        corpo.put("link", link);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.link").value(MENSAGEM_LINK_INVALIDO));

        assertThat(organizacaoNoBanco(id).get("link")).isEqualTo(LINK_ANTIGO);
    }

    @Test
    @DisplayName("RS-21: na edição, responde 400 com a mensagem de http em campos.link e o link não muda")
    void atualizarMinha_deveResponder400ComAMensagemDeHttp_quandoLinkHttp() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Map<String, Object> corpo = dadosDaOrganizacao("Coletivo Travessia");
        corpo.put("link", "http://exemplo.org");

        mvc.perform(atualizarMinha(sessaoDe(responsavel), corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.link").value(MENSAGEM_LINK_HTTP));

        assertThat(organizacaoNoBanco(id).get("link")).isEqualTo(LINK_ANTIGO);
    }

    @Test
    @DisplayName("RS-11: a edição só alcança a organização do usuário da sessão; a de outro responsável não muda")
    void atualizarMinha_deveAlterarSoAPropriaOrganizacao() throws Exception {
        long maria = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long joao = inserirUsuario("joao@exemplo.com", "ORGANIZACAO");
        long daMaria = inserirOrganizacao(maria, "Coletivo Travessia", "PENDENTE", null);
        long doJoao = inserirOrganizacao(joao, "Associação Nova Aurora", "PENDENTE", null);
        Map<String, Object> corpo = dadosDaOrganizacao("Coletivo Travessia Recife");
        corpo.put("id", doJoao);
        corpo.put("usuarioId", joao);

        mvc.perform(atualizarMinha(sessaoDe(maria), corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(daMaria));

        assertThat(organizacaoNoBanco(daMaria).get("nome")).isEqualTo("Coletivo Travessia Recife");
        Map<String, Object> doOutro = organizacaoNoBanco(doJoao);
        assertThat(doOutro.get("nome")).isEqualTo("Associação Nova Aurora");
        assertThat(doOutro.get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
    }

    // ---------- GET /api/organizacoes (UC-25) ----------

    @Test
    @DisplayName("RF-08 / CA-1, RF-27 / CA-6, RS-22: o filtro PENDENTE traz exatamente as duas pendentes com responsável, com os dados da organização e nenhum do responsável")
    void listar_deveTrazerSoAsPendentes_quandoFiltroPendente() throws Exception {
        inserirOrganizacao(inserirUsuario("a@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("c@exemplo.com", "ORGANIZACAO"), "Rede Ponte Aberta", "APROVADA", null);
        inserirOrganizacao(null, "Grupo Sem Responsável", "PENDENTE", null);

        mvc.perform(get("/api/organizacoes").param("status", "PENDENTE").cookie(sessaoDoAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(2))
                .andExpect(jsonPath("$.conteudo.length()").value(2))
                .andExpect(jsonPath("$.conteudo[0].nome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$.conteudo[1].nome").value("Associação Nova Aurora"))
                .andExpect(jsonPath("$.conteudo[0].descricao").value(DESCRICAO_ANTIGA))
                .andExpect(jsonPath("$.conteudo[0].cidade").value("Olinda"))
                .andExpect(jsonPath("$.conteudo[0].uf").value("PE"))
                .andExpect(jsonPath("$.conteudo[0].link").value(LINK_ANTIGO))
                .andExpect(jsonPath("$.conteudo[0].status").value("PENDENTE"))
                .andExpect(jsonPath("$.conteudo[0].criadoEm").exists())
                .andExpect(jsonPath("$.conteudo[0].email").doesNotExist())
                .andExpect(jsonPath("$.conteudo[0].usuario").doesNotExist())
                .andExpect(content().string(not(containsString("a@exemplo.com"))))
                .andExpect(content().string(not(containsString("Grupo Sem Responsável"))));
    }

    @Test
    @DisplayName("RF-08 / CA-10: sem nenhuma organização, responde 200 com a página vazia")
    void listar_deveResponder200ComPaginaVazia_quandoNaoHaOrganizacoes() throws Exception {
        mvc.perform(get("/api/organizacoes").cookie(sessaoDoAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo").isEmpty())
                .andExpect(jsonPath("$.totalElementos").value(0))
                .andExpect(jsonPath("$.pagina").value(0));
    }

    @Test
    @DisplayName("RF-08 / CA-11: com duas PENDENTE e nenhuma REJEITADA, o filtro REJEITADA responde 200 vazio e o filtro PENDENTE traz as duas")
    void listar_deveResponderVazio_quandoNenhumaComOStatus() throws Exception {
        inserirOrganizacao(inserirUsuario("a@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();

        mvc.perform(get("/api/organizacoes").param("status", "REJEITADA").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo").isEmpty())
                .andExpect(jsonPath("$.totalElementos").value(0));
        mvc.perform(get("/api/organizacoes").param("status", "PENDENTE").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(2));
    }

    @Test
    @DisplayName("RS-16: status fora de PENDENTE, APROVADA e REJEITADA responde 400")
    void listar_deveResponder400_quandoStatusForaDaLista() throws Exception {
        mvc.perform(get("/api/organizacoes").param("status", "ARQUIVADA").cookie(sessaoDoAdmin()))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    @DisplayName("RS-26: size acima de 50 é atendido com 50 e o sort do cliente é ignorado (ordem de id crescente)")
    void listar_deveLimitarOTamanhoEIgnorarOSort() throws Exception {
        inserirOrganizacao(inserirUsuario("a@exemplo.com", "ORGANIZACAO"), "Rede Zabelê", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Associação Aurora", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("c@exemplo.com", "ORGANIZACAO"), "Coletivo Mangue", "PENDENTE", null);

        mvc.perform(get("/api/organizacoes").param("size", "100").param("sort", "nome,asc").cookie(sessaoDoAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tamanho").value(50))
                .andExpect(jsonPath("$.conteudo[0].nome").value("Rede Zabelê"))
                .andExpect(jsonPath("$.conteudo[1].nome").value("Associação Aurora"))
                .andExpect(jsonPath("$.conteudo[2].nome").value("Coletivo Mangue"));
    }

    @ParameterizedTest(name = "sort={0}")
    @ValueSource(strings = {"usuario.senha", "inexistente,desc"})
    @DisplayName("RS-26: sort por campo de outra tabela ou inexistente é ignorado: 200 na ordem de id crescente")
    void listar_deveIgnorarOSort_quandoCampoProibidoOuInexistente(String sort) throws Exception {
        inserirOrganizacao(inserirUsuario("a@exemplo.com", "ORGANIZACAO"), "Rede Zabelê", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Associação Aurora", "PENDENTE", null);

        mvc.perform(get("/api/organizacoes").param("sort", sort).cookie(sessaoDoAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].nome").value("Rede Zabelê"))
                .andExpect(jsonPath("$.conteudo[1].nome").value("Associação Aurora"))
                .andExpect(content().string(not(containsString("senha"))));
    }

    @Test
    @DisplayName("RS-26, RNF-10 / CA-12: tamanho padrão 20, e page e size montam a página com os metadados")
    void listar_devePaginar() throws Exception {
        inserirOrganizacao(inserirUsuario("a@exemplo.com", "ORGANIZACAO"), "Rede Zabelê", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Associação Aurora", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("c@exemplo.com", "ORGANIZACAO"), "Coletivo Mangue", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();

        mvc.perform(get("/api/organizacoes").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tamanho").value(20))
                .andExpect(jsonPath("$.totalPaginas").value(1));
        mvc.perform(get("/api/organizacoes").param("page", "1").param("size", "2").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pagina").value(1))
                .andExpect(jsonPath("$.tamanho").value(2))
                .andExpect(jsonPath("$.totalElementos").value(3))
                .andExpect(jsonPath("$.totalPaginas").value(2))
                .andExpect(jsonPath("$.conteudo.length()").value(1))
                .andExpect(jsonPath("$.conteudo[0].nome").value("Coletivo Mangue"));
    }

    // ---------- POST /api/organizacoes/{id}/aprovacao (UC-26) ----------

    @Test
    @DisplayName("RF-08 / CA-2: aprovar com um item conferido, a observação e a versão lida na consulta de análise responde 200 e APROVADA")
    void aprovar_deveResponder200ERegistrarDecisao_quandoPendente() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        long admin = inserirUsuario("ana.admin@exemplo.com", "ADMIN");
        Cookie sessao = sessaoDe(admin);
        long versao = versaoNaAnalise(sessao, id);

        mvc.perform(aprovar(sessao, id, aprovacao(versao, OBSERVACAO, "CONTATO")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.status").value("APROVADA"));

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("APROVADA");
        List<Decisao> historico = historico(id);
        assertThat(historico).hasSize(1);
        assertThat(historico.get(0).decisao()).isEqualTo("APROVADA");
        assertThat(historico.get(0).motivo()).isNull();
        assertThat(historico.get(0).autorId()).isEqualTo(admin);
        assertThat(historico.get(0).decididoEm()).isCloseTo(LocalDateTime.now(relogio), within(1, ChronoUnit.SECONDS));
        assertThat(ultimaDecisaoNoBanco(id).get("observacao")).isEqualTo(OBSERVACAO);
        assertThat(conferenciasDaUltimaDecisao(id)).containsExactly("CONTATO");
    }

    static Stream<Arguments> decisoesForaDoStatusCerto() {
        return Stream.of(
                Arguments.of("aprovar a APROVADA", "APROVADA", null, true),
                Arguments.of("aprovar a REJEITADA", "REJEITADA", MOTIVO, true),
                Arguments.of("rejeitar a REJEITADA", "REJEITADA", MOTIVO, false));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("decisoesForaDoStatusCerto")
    @DisplayName("RF-08 / CA-34: decisão fora do status certo responde 409 e o histórico não ganha registro")
    void decisoes_devemResponder409_quandoForaDoStatusCerto(String caso, String status, String motivoGravado, boolean aprovar)
            throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", status, motivoGravado);
        Cookie admin = sessaoDoAdmin();
        Object versaoAntes = organizacaoNoBanco(id).get("versao");

        mvc.perform(aprovar
                        ? aprovar(admin, id, aprovacao(versaoNaAnalise(admin, id)))
                        : rejeitar(admin, id, motivo("Descrição ainda fora do escopo da plataforma.")))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MENSAGEM_JA_ANALISADA));

        Map<String, Object> depois = organizacaoNoBanco(id);
        assertThat(depois.get("status")).isEqualTo(status);
        assertThat(depois.get("motivo_rejeicao")).isEqualTo(motivoGravado);
        assertThat(depois.get("versao")).isEqualTo(versaoAntes);
        assertThat(contarDecisoes()).isZero();
        assertThat(contarConferencias()).isZero();
    }

    @Test
    @DisplayName("RF-08 / CA-35: rejeitar a APROVADA tira as oportunidades da busca sem apagá-las")
    void rejeitar_deveTirarAsOportunidadesDaBusca_quandoOrganizacaoAprovada() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "APROVADA", null);
        long oportunidade = gravarOportunidade(id, "Oficina de currículo", "Empreendedorismo", "MULHERES", "Recife");
        mvc.perform(get("/api/oportunidades/{id}", oportunidade)).andExpect(status().isOk());

        mvc.perform(rejeitar(sessaoDoAdmin(), id, motivo(MOTIVO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJEITADA"));

        mvc.perform(get("/api/oportunidades/{id}", oportunidade)).andExpect(status().isNotFound());
        mvc.perform(get("/api/oportunidades"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo").isEmpty());
        assertThat(jdbc.queryForObject("SELECT removida FROM oportunidade WHERE id = ?", Boolean.class, oportunidade)).isFalse();
        assertThat(historico(id)).extracting(Decisao::decisao).containsExactly("REJEITADA");
    }

    @Test
    @DisplayName("RS-23, RF-08 / CA-34: duas decisões simultâneas sobre a mesma PENDENTE gravam uma e a outra recebe 409")
    void decisoes_devemGravarSoUma_quandoSimultaneas() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();
        Map<String, Object> corpoDaAprovacao = aprovacao(versaoNaAnalise(admin, id));
        CountDownLatch largada = new CountDownLatch(1);
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            Future<Integer> aprovacao = executor.submit(() -> {
                largada.await();
                return mvc.perform(aprovar(admin, id, corpoDaAprovacao)).andReturn().getResponse().getStatus();
            });
            Future<Integer> rejeicao = executor.submit(() -> {
                largada.await();
                return mvc.perform(rejeitar(admin, id, motivo(MOTIVO))).andReturn().getResponse().getStatus();
            });
            largada.countDown();
            List<Integer> respostas = List.of(aprovacao.get(30, TimeUnit.SECONDS), rejeicao.get(30, TimeUnit.SECONDS));

            assertThat(respostas).containsExactlyInAnyOrder(200, 409);
        } finally {
            executor.shutdownNow();
        }
        assertThat(contarDecisoes()).isEqualTo(1);
        String gravada = historico(id).get(0).decisao();
        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo(gravada);
    }

    @Test
    @DisplayName("RF-08 / CA-7: aprovar organização que não existe, com conferências e observação válidas, responde 404")
    void aprovar_deveResponder404_quandoOrganizacaoNaoExiste() throws Exception {
        mvc.perform(aprovar(sessaoDoAdmin(), ID_INEXISTENTE, aprovacao(0)))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarDecisoes()).isZero();
        assertThat(contarConferencias()).isZero();
    }

    @Test
    @DisplayName("RF-08 / CA-7, RF-27 / CA-6: aprovar organização cujo responsável excluiu a conta responde 404 e nada muda")
    void aprovar_deveResponder404_quandoResponsavelExcluiuAConta() throws Exception {
        long id = inserirOrganizacao(null, "Grupo Sem Responsável", "PENDENTE", null);

        mvc.perform(aprovar(sessaoDoAdmin(), id, aprovacao(0)))
                .andExpect(status().isNotFound());

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
    }

    private static Map<String, Object> aprovacaoCom(String campo, Object valor) {
        Map<String, Object> corpo = aprovacao(0);
        if (valor == AUSENTE) {
            corpo.remove(campo);
        } else {
            corpo.put(campo, valor);
        }
        return corpo;
    }

    /** Caso, corpo (nulo = sem corpo), campo com erro (nulo = 400 sem campos) e mensagem (UC-26, tabela de respostas). */
    static Stream<Arguments> aprovacoesInvalidas() {
        return Stream.of(
                Arguments.of("sem corpo", null, null, null),
                Arguments.of("conferencias ausente", aprovacaoCom("conferencias", AUSENTE), "conferencias", MENSAGEM_SEM_CONFERENCIA),
                Arguments.of("conferencias null", aprovacaoCom("conferencias", null), "conferencias", MENSAGEM_SEM_CONFERENCIA),
                Arguments.of("conferencias []", aprovacaoCom("conferencias", List.of()), "conferencias", MENSAGEM_SEM_CONFERENCIA),
                Arguments.of("conferencias [TELEFONE]", aprovacaoCom("conferencias", List.of("TELEFONE")), "conferencias",
                        MENSAGEM_FORA_DA_LISTA),
                Arguments.of("conferencias [CONTATO, TELEFONE]", aprovacaoCom("conferencias", List.of("CONTATO", "TELEFONE")),
                        "conferencias", MENSAGEM_FORA_DA_LISTA),
                Arguments.of("conferencias [CONTATO, CNPJ]",
                        aprovacaoCom("conferencias", List.of("CONTATO", "CNPJ")), "conferencias", MENSAGEM_FORA_DA_LISTA),
                Arguments.of("conferencias [null]", aprovacaoCom("conferencias", Arrays.asList((String) null)), "conferencias",
                        MENSAGEM_FORA_DA_LISTA),
                Arguments.of("observacao ausente", aprovacaoCom("observacao", AUSENTE), "observacao", MENSAGEM_SEM_OBSERVACAO),
                Arguments.of("observacao vazia", aprovacaoCom("observacao", ""), "observacao", MENSAGEM_SEM_OBSERVACAO),
                Arguments.of("observacao com 12 espaços", aprovacaoCom("observacao", " ".repeat(12)), "observacao",
                        MENSAGEM_SEM_OBSERVACAO),
                Arguments.of("observacao Conferido", aprovacaoCom("observacao", "Conferido"), "observacao",
                        MENSAGEM_TAMANHO_OBSERVACAO),
                Arguments.of("observacao Conferido entre espaços", aprovacaoCom("observacao", "  Conferido  "), "observacao",
                        MENSAGEM_TAMANHO_OBSERVACAO),
                Arguments.of("observacao com 501 caracteres", aprovacaoCom("observacao", "o".repeat(501)), "observacao",
                        MENSAGEM_TAMANHO_OBSERVACAO),
                // RS-16: o limite de 1000 vale para o texto bruto, contado antes de aparar
                Arguments.of("observacao Tudo certo depois de 991 espaços", aprovacaoCom("observacao", " ".repeat(991) + "Tudo certo"),
                        "observacao", MENSAGEM_TAMANHO_OBSERVACAO),
                Arguments.of("observacao com 1001 caracteres", aprovacaoCom("observacao", "o".repeat(1001)), "observacao",
                        MENSAGEM_TAMANHO_OBSERVACAO),
                Arguments.of("versao ausente", aprovacaoCom("versao", AUSENTE), "versao", MENSAGEM_SEM_VERSAO),
                Arguments.of("versao null", aprovacaoCom("versao", null), "versao", MENSAGEM_SEM_VERSAO),
                // RNF-03 / CA-1 (Fase 7): valor ilegível no tipo do campo sai no campo, não no 400 genérico
                Arguments.of("versao abc", aprovacaoCom("versao", "abc"), "versao", "Valor inválido."));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("aprovacoesInvalidas")
    @DisplayName("RF-08 / CA-13, CA-14, CA-15, CA-23, RS-15, RS-16: aprovação com conferências, observação ou versão inválidas responde 400 e nada é gravado")
    void aprovar_deveResponder400ENadaGravar_quandoCorpoInvalido(String caso, Map<String, Object> corpo, String campo,
            String mensagem) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        MockHttpServletRequestBuilder pedido = corpo == null
                // como a aprovação era antes da fatia 2: sem corpo nenhum
                ? post("/api/organizacoes/{id}/aprovacao", id).cookie(sessaoDoAdmin()).with(comTokenCsrf())
                : aprovar(sessaoDoAdmin(), id, corpo);

        ResultActions resposta = mvc.perform(pedido)
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        if (campo == null) {
            resposta.andExpect(jsonPath("$.campos").doesNotExist());
        } else {
            resposta.andExpect(jsonPath("$.campos." + campo).value(mensagem));
        }

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
        assertThat(contarConferencias()).isZero();
    }

    @Test
    @DisplayName("RS-16: sem conferência e com a observação em branco, os dois erros saem juntos na mesma resposta")
    void aprovar_deveResponderOsDoisCampos_quandoSemConferenciaEObservacaoEmBranco() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        Map<String, Object> corpo = aprovacao(0);
        corpo.put("conferencias", List.of());
        corpo.put("observacao", "");

        mvc.perform(aprovar(sessaoDoAdmin(), id, corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.conferencias").value(MENSAGEM_SEM_CONFERENCIA))
                .andExpect(jsonPath("$.campos.observacao").value(MENSAGEM_SEM_OBSERVACAO));

        assertThat(contarDecisoes()).isZero();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"SITE_OU_REDE_SOCIAL", "CONTATO", "DESCRICAO_COMPATIVEL", "NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO"})
    @DisplayName("RF-08 / CA-15, CA-19, RS-15: cada conferência da lista, sozinha, aprova")
    void aprovar_deveAprovar_comCadaConferenciaSozinha(String conferencia) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();

        mvc.perform(aprovar(admin, id, aprovacao(versaoNaAnalise(admin, id), OBSERVACAO, conferencia)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APROVADA"));

        assertThat(conferenciasDaUltimaDecisao(id)).containsExactly(conferencia);
    }

    @Test
    @DisplayName("RF-08 / CA-15, CA-14, RS-15: conferência repetida conta uma vez e a observação é gravada sem os espaços das pontas")
    void aprovar_deveGravarConferenciaUmaVezEObservacaoAparada() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();

        mvc.perform(aprovar(admin, id, aprovacao(versaoNaAnalise(admin, id), "  Tudo certo  ", "CONTATO", "CONTATO")))
                .andExpect(status().isOk());

        assertThat(conferenciasDaUltimaDecisao(id)).containsExactly("CONTATO");
        assertThat(ultimaDecisaoNoBanco(id).get("observacao")).isEqualTo("Tudo certo");
    }

    @Test
    @DisplayName("RF-08 / CA-16, RS-15, RS-12: a aprovação grava o ADMIN da sessão e o relógio do servidor, mesmo com autor e data no corpo")
    void aprovar_deveIgnorarCamposDeControleDoCorpo() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        long admin = inserirUsuario("Carla Mendes", "carla.admin@exemplo.com", "ADMIN");
        Cookie sessao = sessaoDe(admin);
        Map<String, Object> corpo = aprovacao(versaoNaAnalise(sessao, id), "Site e telefone conferidos com a coordenadora.",
                "SITE_OU_REDE_SOCIAL", "CONTATO");
        corpo.put("autorId", 424242);
        corpo.put("decididoEm", "2000-01-01T00:00:00");
        corpo.put("decisao", "REJEITADA");
        corpo.put("status", "REJEITADA");
        // a cópia vem do banco, nunca do corpo (RF-08 / CA-24)
        corpo.put("nome", "Nome Forjado pelo Cliente");
        corpo.put("descricao", "Descrição forjada pelo cliente, com texto suficiente.");
        corpo.put("cidade", "Cidade Forjada");
        corpo.put("uf", "SP");
        corpo.put("link", "https://forjado.example");

        mvc.perform(aprovar(sessao, id, corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APROVADA"));

        assertThat(contarDecisoes()).isEqualTo(1);
        Map<String, Object> decisao = ultimaDecisaoNoBanco(id);
        assertThat(decisao.get("decisao")).isEqualTo("APROVADA");
        assertThat(((Number) decisao.get("autor_id")).longValue()).isEqualTo(admin);
        assertThat((LocalDateTime) decisao.get("decidido_em")).isCloseTo(LocalDateTime.now(relogio), within(1, ChronoUnit.SECONDS));
        assertThat(decisao.get("observacao")).isEqualTo("Site e telefone conferidos com a coordenadora.");
        assertThat(decisao.get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(decisao.get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(decisao.get("cidade")).isEqualTo("Olinda");
        assertThat(decisao.get("uf")).isEqualTo("PE");
        assertThat(decisao.get("link")).isEqualTo(LINK_ANTIGO);
        // só as duas marcadas, sem as outras duas (cenários da fatia 2)
        assertThat(conferenciasDaUltimaDecisao(id)).containsExactly("CONTATO", "SITE_OU_REDE_SOCIAL");
        Map<String, Object> organizacao = organizacaoNoBanco(id);
        assertThat(organizacao.get("status")).isEqualTo("APROVADA");
        assertThat(organizacao.get("nome")).isEqualTo("Coletivo Travessia");
    }

    @Test
    @DisplayName("RF-08 / CA-23, RS-15: aprovação com a versão que o ADMIN não viu responde 409 e nada é gravado")
    void aprovar_deveResponder409_quandoAOrganizacaoMudouDepoisDaConsulta() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();
        long versaoVista = versaoNaAnalise(admin, id);
        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("Coletivo Travessia"))).andExpect(status().isOk());

        mvc.perform(aprovar(admin, id, aprovacao(versaoVista)))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value(MENSAGEM_VERSAO));

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
        assertThat(contarConferencias()).isZero();
        // com a versão nova, a aprovação passa
        assertThat(versaoNaAnalise(admin, id)).isGreaterThan(versaoVista);
    }

    @Test
    @DisplayName("RF-08 / CA-23, RS-15: o pedido de aprovação repetido responde 409 e deixa um só registro")
    void aprovar_deveResponder409_quandoPedidoRepetido() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();
        Map<String, Object> corpo = aprovacao(versaoNaAnalise(admin, id));

        mvc.perform(aprovar(admin, id, corpo)).andExpect(status().isOk());
        // RF-08 / CA-34 (fatia 6): o status vem antes da versão, e a APROVADA não aceita outra aprovação
        mvc.perform(aprovar(admin, id, corpo))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_JA_ANALISADA));

        assertThat(contarDecisoes()).isEqualTo(1);
        assertThat(contarConferencias()).isEqualTo(1);
    }

    @Test
    @DisplayName("RS-22: conferências, observação e autor da aprovação só aparecem no histórico")
    void aprovacao_naoDeveExporConferenciasObservacaoNemAutorForaDoHistorico() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Cookie admin = sessaoDe(inserirUsuario("Carla Mendes", "carla.admin@exemplo.com", "ADMIN"));
        String observacao = "Observação exclusiva do histórico 4471.";

        String daAprovacao = mvc.perform(aprovar(admin, id, aprovacao(versaoNaAnalise(admin, id), observacao, "CONTATO")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String daLista = mvc.perform(get("/api/organizacoes").cookie(admin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String doPerfil = mvc.perform(get("/api/organizacoes/minha").cookie(sessaoDe(responsavel)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();

        for (String corpo : List.of(daAprovacao, daLista, doPerfil)) {
            assertThat(corpo).doesNotContain(observacao, "conferencias", "CONTATO", "Carla Mendes", "autor", "observacao");
        }
        listarDecisoes(admin, id)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].observacao").value(observacao))
                .andExpect(jsonPath("$[0].conferencias[0]").value("CONTATO"))
                .andExpect(jsonPath("$[0].autorNome").value("Carla Mendes"));
    }

    // ---------- POST /api/organizacoes/{id}/rejeicao (UC-27) ----------

    @Test
    @DisplayName("RF-08 / CA-4, RF-07 / CA-1, RS-15: rejeitar com motivo responde 200 com REJEITADA, grava o histórico com o motivo, e o responsável vê o motivo no perfil")
    void rejeitar_deveResponder200EOResponsavelVerOMotivo_quandoComMotivo() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        long admin = inserirUsuario("ana.admin@exemplo.com", "ADMIN");

        mvc.perform(rejeitar(sessaoDe(admin), id, motivo(MOTIVO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJEITADA"))
                .andExpect(jsonPath("$.motivoRejeicao").value(MOTIVO));

        mvc.perform(get("/api/organizacoes/minha").cookie(sessaoDe(responsavel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJEITADA"))
                .andExpect(jsonPath("$.motivoRejeicao").value(MOTIVO));
        List<Decisao> historico = historico(id);
        assertThat(historico).hasSize(1);
        assertThat(historico.get(0).decisao()).isEqualTo("REJEITADA");
        assertThat(historico.get(0).motivo()).isEqualTo(MOTIVO);
        assertThat(historico.get(0).autorId()).isEqualTo(admin);
    }

    @Test
    @DisplayName("RF-08, RS-15: o ADMIN rejeita uma organização já APROVADA")
    void rejeitar_deveResponder200_quandoAprovada() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "APROVADA", null);

        mvc.perform(rejeitar(sessaoDoAdmin(), id, motivo(MOTIVO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJEITADA"));

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("REJEITADA");
    }

    @Test
    @DisplayName("RF-08 / CA-3, RS-16: rejeitar sem motivo responde 400 com \"Informe o motivo da rejeição.\" e o status não muda")
    void rejeitar_deveResponder400_quandoSemMotivo() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);

        mvc.perform(rejeitar(sessaoDoAdmin(), id, Map.of()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.motivo").value(MENSAGEM_SEM_MOTIVO));

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
    }

    @ParameterizedTest(name = "motivo com {0} caracteres")
    @ValueSource(ints = {9, 501})
    @DisplayName("RS-16: motivo fora de 10 a 500 caracteres responde 400 em campos.motivo e nada muda")
    void rejeitar_deveResponder400_quandoMotivoForaDoLimite(int tamanho) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);

        mvc.perform(rejeitar(sessaoDoAdmin(), id, motivo("m".repeat(tamanho))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.motivo").exists());

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
    }

    @Test
    @DisplayName("RF-08 / CA-7: rejeitar organização que não existe responde 404 e nada é gravado")
    void rejeitar_deveResponder404_quandoOrganizacaoNaoExiste() throws Exception {
        mvc.perform(rejeitar(sessaoDoAdmin(), ID_INEXISTENTE, motivo(MOTIVO)))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarDecisoes()).isZero();
    }

    @Test
    @DisplayName("RS-12: na rejeição, status, autor e data vindos do corpo são ignorados; valem o ADMIN da sessão e o relógio do servidor")
    void rejeitar_deveIgnorarCamposDeControleDoCorpo() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        long admin = inserirUsuario("ana.admin@exemplo.com", "ADMIN");
        Map<String, Object> corpo = motivo(MOTIVO);
        corpo.put("status", "APROVADA");
        corpo.put("autorId", 424242);
        corpo.put("decididoEm", "2000-01-01T00:00:00");

        mvc.perform(rejeitar(sessaoDe(admin), id, corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJEITADA"));

        Decisao decisao = historico(id).get(0);
        assertThat(decisao.autorId()).isEqualTo(admin);
        assertThat(decisao.decididoEm()).isCloseTo(LocalDateTime.now(relogio), within(1, ChronoUnit.SECONDS));
    }

    // ---------- histórico (RS-15) ----------

    @Test
    @DisplayName("RF-08 / CA-8, RS-15: aprovar, rejeitar com motivo e aprovar de novo deixam três registros em ordem, e os dois primeiros não mudam")
    void decisoes_devemDeixarTresRegistros_semAlterarOsAnteriores() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        long admin = inserirUsuario("ana.admin@exemplo.com", "ADMIN");
        Cookie sessao = sessaoDe(admin);

        LocalDateTime primeira = LocalDateTime.now(relogio);
        aprovarComAVersaoDaAnalise(sessao, id, OBSERVACAO);
        relogio.avancar(Duration.ofMinutes(1));
        LocalDateTime segunda = LocalDateTime.now(relogio);
        mvc.perform(rejeitar(sessao, id, motivo(MOTIVO))).andExpect(status().isOk());
        List<Decisao> antesDaTerceira = historico(id);
        corrigirOsDados(responsavel);
        relogio.avancar(Duration.ofMinutes(1));
        LocalDateTime terceira = LocalDateTime.now(relogio);
        aprovarComAVersaoDaAnalise(sessao, id, "Descrição conferida de novo com a equipe.", "DESCRICAO_COMPATIVEL");

        List<Decisao> historico = historico(id);
        assertThat(historico).extracting(Decisao::decisao).containsExactly("APROVADA", "REJEITADA", "APROVADA");
        assertThat(historico).extracting(Decisao::motivo).containsExactly(null, MOTIVO, null);
        assertThat(historico).extracting(Decisao::autorId).containsOnly(admin);
        assertThat(historico.get(0).decididoEm()).isCloseTo(primeira, within(1, ChronoUnit.SECONDS));
        assertThat(historico.get(1).decididoEm()).isCloseTo(segunda, within(1, ChronoUnit.SECONDS));
        assertThat(historico.get(2).decididoEm()).isCloseTo(terceira, within(1, ChronoUnit.SECONDS));
        assertThat(historico.subList(0, 2)).isEqualTo(antesDaTerceira);
    }

    // ---------- GET /api/organizacoes/{id}/decisoes (UC-43) ----------

    @Test
    @DisplayName("RF-08 / CA-8, CA-17, RS-15, RS-26: o ADMIN lê o histórico do mais recente ao mais antigo")
    void listarDecisoes_deveResponderDoMaisRecenteAoMaisAntigo_ignorandoPaginacaoEOrdemDoCliente() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        long semDecisoes = inserirOrganizacao(inserirUsuario("joao@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora",
                "PENDENTE", null);
        Cookie admin = sessaoDe(inserirUsuario("Carla Mendes", "carla.admin@exemplo.com", "ADMIN"));
        aprovarComAVersaoDaAnalise(admin, id, OBSERVACAO, "SITE_OU_REDE_SOCIAL", "CONTATO");
        relogio.avancar(Duration.ofMinutes(1));
        mvc.perform(rejeitar(admin, id, motivo(MOTIVO))).andExpect(status().isOk());
        corrigirOsDados(responsavel);
        relogio.avancar(Duration.ofMinutes(1));
        aprovarComAVersaoDaAnalise(admin, id, "Descrição conferida de novo com a equipe.", "DESCRICAO_COMPATIVEL");

        mvc.perform(get("/api/organizacoes/{id}/decisoes", id).cookie(admin)
                .param("page", "1").param("size", "1").param("sort", "decididoEm,asc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].decisao").value("APROVADA"))
                .andExpect(jsonPath("$[0].observacao").value("Descrição conferida de novo com a equipe."))
                .andExpect(jsonPath("$[0].conferencias.length()").value(1))
                .andExpect(jsonPath("$[0].conferencias[0]").value("DESCRICAO_COMPATIVEL"))
                .andExpect(jsonPath("$[0].motivo").doesNotExist())
                .andExpect(jsonPath("$[0].autorNome").value("Carla Mendes"))
                .andExpect(jsonPath("$[0].decididoEm").exists())
                .andExpect(jsonPath("$[0].nome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$[0].descricao").value(DESCRICAO_ANTIGA))
                .andExpect(jsonPath("$[0].cidade").value("Olinda"))
                .andExpect(jsonPath("$[0].uf").value("PE"))
                .andExpect(jsonPath("$[0].link").value(LINK_ANTIGO))
                .andExpect(jsonPath("$[1].decisao").value("REJEITADA"))
                .andExpect(jsonPath("$[1].motivo").value(MOTIVO))
                .andExpect(jsonPath("$[1].observacao").doesNotExist())
                .andExpect(jsonPath("$[1].conferencias").isEmpty())
                .andExpect(jsonPath("$[2].decisao").value("APROVADA"))
                .andExpect(jsonPath("$[2].observacao").value(OBSERVACAO))
                .andExpect(jsonPath("$[2].conferencias.length()").value(2));

        listarDecisoes(admin, semDecisoes)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$").isEmpty());
        listarDecisoes(admin, ID_INEXISTENTE)
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    @DisplayName("RF-08 / CA-18, RS-15, RS-10: o histórico responde 403 a quem não é ADMIN e 401 sem sessão")
    void listarDecisoes_deveResponder403E401_quandoNaoEAdmin() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        long cidadao = inserirUsuario("joana@exemplo.com", "CIDADAO");
        aprovarComAVersaoDaAnalise(sessaoDoAdmin(), id, OBSERVACAO);

        // a ORGANIZACAO dona do histórico também recebe 403
        for (Cookie sessao : List.of(sessaoDe(responsavel), sessaoDe(cidadao))) {
            String corpo = listarDecisoes(sessao, id)
                    .andExpect(status().isForbidden())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andReturn().getResponse().getContentAsString();
            assertThat(corpo).doesNotContain(OBSERVACAO, "CONTATO");
        }
        String semSessao = mvc.perform(get("/api/organizacoes/{id}/decisoes", id))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn().getResponse().getContentAsString();
        assertThat(semSessao).doesNotContain(OBSERVACAO, "CONTATO");
    }

    static Stream<HttpMethod> verbosDeEscrita() {
        return Stream.of(HttpMethod.POST, HttpMethod.PUT, HttpMethod.DELETE);
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("verbosDeEscrita")
    @DisplayName("RF-08 / CA-18, RS-15: o histórico não tem operação de escrita")
    void historico_naoDeveTerOperacaoDeEscrita(HttpMethod verbo) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();
        aprovarComAVersaoDaAnalise(admin, id, OBSERVACAO);
        Map<String, Object> antes = ultimaDecisaoNoBanco(id);

        mvc.perform(request(verbo, "/api/organizacoes/{id}/decisoes", id).cookie(admin).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(motivo(MOTIVO))))
                .andExpect(status().isMethodNotAllowed());

        assertThat(contarDecisoes()).isEqualTo(1);
        assertThat(ultimaDecisaoNoBanco(id)).isEqualTo(antes);
    }

    @Test
    @DisplayName("RS-22: o histórico de decisões traz do autor só o nome")
    void listarDecisoes_deveTrazerDoAutorSoONome() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("Maria Souza", "maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia",
                "PENDENTE", null);
        long admin = inserirUsuario("Carla Mendes", "carla.admin@exemplo.com", "ADMIN");
        Cookie sessao = sessaoDe(admin);
        aprovarComAVersaoDaAnalise(sessao, id, OBSERVACAO);

        String corpo = listarDecisoes(sessao, id)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].autorNome").value("Carla Mendes"))
                .andExpect(jsonPath("$[0].id").doesNotExist())
                .andExpect(jsonPath("$[0].autorId").doesNotExist())
                .andExpect(jsonPath("$[0].autor").doesNotExist())
                .andExpect(jsonPath("$[0].emailResponsavel").doesNotExist())
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain("carla.admin@exemplo.com", "ADMIN", "perfil", "ativo",
                "maria@exemplo.com", "Maria Souza", "1990-05-10");
    }

    @Test
    @DisplayName("RF-08 / CA-33, RS-15, RS-32: o ADMIN lê o histórico de organização sem responsável")
    void listarDecisoes_deveResponder200_quandoResponsavelExcluiuAConta() throws Exception {
        // a exclusão da conta é da fatia 6: a organização sem responsável é montada direto no banco
        long id = inserirOrganizacao(null, "Grupo Sem Responsável", "APROVADA", null);
        long admin = inserirUsuario("Carla Mendes", "carla.admin@exemplo.com", "ADMIN");
        LocalDateTime agora = LocalDateTime.now(relogio).withNano(0);
        inserirDecisao(id, "REJEITADA", MOTIVO, null, admin, agora.minusDays(2));
        inserirDecisao(id, "APROVADA", null, OBSERVACAO, admin, agora.minusDays(1));
        Cookie sessao = sessaoDe(admin);

        String corpo = listarDecisoes(sessao, id)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].decisao").value("APROVADA"))
                .andExpect(jsonPath("$[0].observacao").value(OBSERVACAO))
                .andExpect(jsonPath("$[0].autorNome").value("Carla Mendes"))
                .andExpect(jsonPath("$[0].nome").value("Grupo Sem Responsável"))
                .andExpect(jsonPath("$[1].decisao").value("REJEITADA"))
                .andExpect(jsonPath("$[1].motivo").value(MOTIVO))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain("responsavel", "email", "@exemplo.com");
        // a organização continua fora da lista (UC-25) e da análise (UC-44)
        mvc.perform(get("/api/organizacoes").cookie(sessao))
                .andExpect(content().string(not(containsString("Grupo Sem Responsável"))));
        consultarAnalise(sessao, id).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("RF-08 / CA-24, RS-15: a cópia da decisão não muda quando a organização edita o perfil")
    void copiaDaDecisao_naoDeveMudar_quandoOrganizacaoEditaOPerfil() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();
        aprovarComAVersaoDaAnalise(admin, id, OBSERVACAO);
        // aprovar não muda editadoEm
        assertThat(organizacaoNoBanco(id).get("editado_em")).isNull();
        relogio.avancar(Duration.ofDays(8));

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("Coletivo Travessia")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APROVADA"));

        Map<String, Object> organizacao = organizacaoNoBanco(id);
        assertThat(organizacao.get("descricao")).isEqualTo(DESCRICAO);
        assertThat((LocalDateTime) organizacao.get("editado_em"))
                .isCloseTo(LocalDateTime.now(relogio), within(1, ChronoUnit.SECONDS));
        Map<String, Object> decisao = ultimaDecisaoNoBanco(id);
        assertThat(decisao.get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
        assertThat(decisao.get("cidade")).isEqualTo("Olinda");
        assertThat(decisao.get("link")).isEqualTo(LINK_ANTIGO);
        listarDecisoes(admin, id)
                .andExpect(jsonPath("$[0].descricao").value(DESCRICAO_ANTIGA))
                .andExpect(jsonPath("$[0].link").value(LINK_ANTIGO));
    }

    @Test
    @DisplayName("RS-23: id que não é número no histórico e na consulta de análise responde 400 com campos.id \"Valor inválido.\" (fatia 4)")
    void historicoEAnalise_devemResponder400_quandoIdNaoENumero() throws Exception {
        Cookie admin = sessaoDoAdmin();

        for (String caminho : List.of("/api/organizacoes/abc/decisoes", "/api/organizacoes/abc/analise")) {
            mvc.perform(get(caminho).cookie(admin))
                    .andExpect(status().isBadRequest())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.campos.id").value("Valor inválido."));
        }
    }

    // ---------- GET /api/organizacoes/{id}/analise (UC-44) ----------

    @Test
    @DisplayName("RF-08 / CA-20: a consulta de análise devolve a descrição, a cidade, a UF, o link, a versão e o e-mail do responsável")
    void consultarAnalise_deveDevolverOsDadosAVersaoEOEmailDoResponsavel() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("Maria Souza", "ana@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia",
                "PENDENTE", null);

        String corpo = consultarAnalise(sessaoDoAdmin(), id)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.organizacao.id").value(id))
                .andExpect(jsonPath("$.organizacao.nome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$.organizacao.descricao").value(DESCRICAO_ANTIGA))
                .andExpect(jsonPath("$.organizacao.cidade").value("Olinda"))
                .andExpect(jsonPath("$.organizacao.uf").value("PE"))
                .andExpect(jsonPath("$.organizacao.link").value(LINK_ANTIGO))
                .andExpect(jsonPath("$.organizacao.status").value("PENDENTE"))
                .andExpect(jsonPath("$.organizacao.criadoEm").exists())
                .andExpect(jsonPath("$.organizacao.editadoEm").doesNotExist())
                .andExpect(jsonPath("$.organizacao.ultimaDecisao").doesNotExist())
                .andExpect(jsonPath("$.organizacao.versao").doesNotExist())
                .andExpect(jsonPath("$.versao").value(0))
                .andExpect(jsonPath("$.emailResponsavel").value("ana@exemplo.com"))
                .andExpect(jsonPath("$.nomesRepetidos").isArray())
                .andExpect(jsonPath("$.nomesRepetidos").isEmpty())
                .andExpect(jsonPath("$.responsavel").doesNotExist())
                .andReturn().getResponse().getContentAsString();

        // do responsável, só o e-mail
        assertThat(corpo).doesNotContain("Maria Souza", "1990-05-10", "dataNascimento", "senha");
    }

    @Test
    @DisplayName("RS-48: consulta de análise de organização que não existe ou sem responsável responde 404")
    void consultarAnalise_deveResponder404_quandoNaoExisteOuSemResponsavel() throws Exception {
        long comResponsavel = inserirOrganizacao(inserirUsuario("ana@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia",
                "PENDENTE", null);
        long semResponsavel = inserirOrganizacao(null, "Grupo Sem Responsável", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();
        // controle: a rota existe, e o 404 abaixo é o da organização, não o de rota inexistente
        consultarAnalise(admin, comResponsavel).andExpect(status().isOk());

        consultarAnalise(admin, ID_INEXISTENTE)
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        consultarAnalise(admin, semResponsavel).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("RF-08 / CA-20, RS-48, RS-10: a consulta de análise responde 403 a quem não é ADMIN e 401 sem sessão")
    void consultarAnalise_deveResponder403E401_quandoNaoEAdmin() throws Exception {
        long responsavel = inserirUsuario("ana@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        long cidadao = inserirUsuario("joana@exemplo.com", "CIDADAO");

        // a própria organização também recebe 403
        for (Cookie sessao : List.of(sessaoDe(responsavel), sessaoDe(cidadao))) {
            String corpo = consultarAnalise(sessao, id)
                    .andExpect(status().isForbidden())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andReturn().getResponse().getContentAsString();
            assertThat(corpo).doesNotContain("ana@exemplo.com");
        }
        String semSessao = mvc.perform(get("/api/organizacoes/{id}/analise", id))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn().getResponse().getContentAsString();
        assertThat(semSessao).doesNotContain("ana@exemplo.com");
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("verbosDeEscrita")
    @DisplayName("RS-08, RS-48: a consulta de análise só tem leitura")
    void analise_naoDeveTerOperacaoDeEscrita(HttpMethod verbo) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("ana@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);

        mvc.perform(request(verbo, "/api/organizacoes/{id}/analise", id).cookie(sessaoDoAdmin()).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(aprovacao(0))))
                .andExpect(status().isMethodNotAllowed());

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
    }

    @Test
    @DisplayName("RF-08 / CA-21: a consulta de análise lista o nome e o status de cada organização de nome igual, e nenhuma para nome único")
    void consultarAnalise_deveListarAsOrganizacoesDeNomeIgual() throws Exception {
        inserirOrganizacao(inserirUsuario("a@exemplo.com", "ORGANIZACAO"), "COLETIVO TRAVESSIA", "APROVADA", null);
        long analisada = inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        // a que ficou sem responsável também conta (CN-6)
        inserirOrganizacao(null, "coletivo travéssia", "REJEITADA", null);
        long nomeUnico = inserirOrganizacao(inserirUsuario("c@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia Recife",
                "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();

        consultarAnalise(admin, analisada)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nomesRepetidos.length()").value(2))
                .andExpect(jsonPath("$.nomesRepetidos[0].nome").value("COLETIVO TRAVESSIA"))
                .andExpect(jsonPath("$.nomesRepetidos[0].status").value("APROVADA"))
                .andExpect(jsonPath("$.nomesRepetidos[1].nome").value("coletivo travéssia"))
                .andExpect(jsonPath("$.nomesRepetidos[1].status").value("REJEITADA"))
                .andExpect(jsonPath("$.nomesRepetidos[0].id").doesNotExist());
        consultarAnalise(admin, nomeUnico)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nomesRepetidos").isEmpty());
    }

    @Test
    @DisplayName("RF-08 / CA-25: a lista e a consulta de análise trazem a última decisão, com o motivo quando é uma rejeição")
    void listaEAnalise_devemTrazerAUltimaDecisao() throws Exception {
        long responsavel = inserirUsuario("a@exemplo.com", "ORGANIZACAO");
        long voltouDaRejeicao = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora", "PENDENTE", null);
        long aprovada = inserirOrganizacao(inserirUsuario("c@exemplo.com", "ORGANIZACAO"), "Rede Ponte Aberta", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();
        mvc.perform(rejeitar(admin, voltouDaRejeicao, motivo(MOTIVO))).andExpect(status().isOk());
        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("Coletivo Travessia"))).andExpect(status().isOk());
        aprovarComAVersaoDaAnalise(admin, aprovada, OBSERVACAO);

        mvc.perform(get("/api/organizacoes").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].status").value("PENDENTE"))
                .andExpect(jsonPath("$.conteudo[0].motivoRejeicao").doesNotExist())
                .andExpect(jsonPath("$.conteudo[0].ultimaDecisao.decisao").value("REJEITADA"))
                .andExpect(jsonPath("$.conteudo[0].ultimaDecisao.motivo").value(MOTIVO))
                .andExpect(jsonPath("$.conteudo[0].ultimaDecisao.decididoEm").exists())
                .andExpect(jsonPath("$.conteudo[0].ultimaDecisao.autorNome").doesNotExist())
                .andExpect(jsonPath("$.conteudo[0].ultimaDecisao.autorId").doesNotExist())
                .andExpect(jsonPath("$.conteudo[1].ultimaDecisao").doesNotExist())
                .andExpect(jsonPath("$.conteudo[2].ultimaDecisao.decisao").value("APROVADA"))
                .andExpect(jsonPath("$.conteudo[2].ultimaDecisao.motivo").doesNotExist())
                .andExpect(jsonPath("$.conteudo[2].ultimaDecisao.observacao").doesNotExist())
                .andExpect(jsonPath("$.conteudo[2].ultimaDecisao.conferencias").doesNotExist());
        consultarAnalise(admin, voltouDaRejeicao)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.organizacao.ultimaDecisao.decisao").value("REJEITADA"))
                .andExpect(jsonPath("$.organizacao.ultimaDecisao.motivo").value(MOTIVO));
    }

    @Test
    @DisplayName("RS-22, RS-48: o e-mail do responsável só aparece na consulta de análise")
    void emailDoResponsavel_deveAparecerSoNaConsultaDeAnalise() throws Exception {
        long responsavel = inserirUsuario("ana@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        long outra = inserirOrganizacao(inserirUsuario("bia@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora", "PENDENTE",
                null);
        Cookie admin = sessaoDoAdmin();

        consultarAnalise(admin, id).andExpect(jsonPath("$.emailResponsavel").value("ana@exemplo.com"));
        List<String> respostas = List.of(
                mvc.perform(aprovar(admin, id, aprovacao(versaoNaAnalise(admin, id))))
                        .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(),
                mvc.perform(rejeitar(admin, outra, motivo(MOTIVO)))
                        .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(),
                mvc.perform(get("/api/organizacoes").cookie(admin))
                        .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(),
                listarDecisoes(admin, id).andExpect(status().isOk()).andReturn().getResponse().getContentAsString(),
                mvc.perform(get("/api/organizacoes/minha").cookie(sessaoDe(responsavel)))
                        .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());

        for (String corpo : respostas) {
            assertThat(corpo).doesNotContain("ana@exemplo.com", "bia@exemplo.com", "emailResponsavel");
        }
    }

    // ---------- editadoEm (RS-48) ----------

    @Test
    @DisplayName("RS-48, RS-12: editadoEm e versao no corpo da edição do perfil são ignorados")
    void atualizarMinha_deveIgnorarEditadoEmEVersaoDoCorpo() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Map<String, Object> corpo = dadosDaOrganizacao("Coletivo Travessia");
        corpo.put("editadoEm", "2020-01-01T00:00:00");
        corpo.put("versao", 999);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), corpo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.editadoEm").exists())
                .andExpect(jsonPath("$.editadoEm", not(containsString("2020"))))
                .andExpect(jsonPath("$.versao").doesNotExist());

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat((LocalDateTime) gravada.get("editado_em")).isCloseTo(LocalDateTime.now(relogio), within(1, ChronoUnit.SECONDS));
        assertThat(((Number) gravada.get("versao")).longValue()).isEqualTo(1L);
    }

    @Test
    @DisplayName("RF-08 / CA-24, RS-48: a lista do ADMIN traz editadoEm, e as respostas públicas não")
    void listar_deveTrazerEditadoEm_eACadastroPublicoNao() throws Exception {
        long responsavel = inserirUsuario("a@exemplo.com", "ORGANIZACAO");
        inserirOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);
        inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora", "APROVADA", null);
        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("Coletivo Travessia"))).andExpect(status().isOk());

        mvc.perform(get("/api/organizacoes").cookie(sessaoDoAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].editadoEm").exists())
                .andExpect(jsonPath("$.conteudo[0].versao").doesNotExist())
                .andExpect(jsonPath("$.conteudo[1].editadoEm").doesNotExist());
        // a única resposta a um visitante na fatia 2 é a do cadastro: sem editadoEm preenchido nem versão
        mvc.perform(pedidoDeCadastro(cadastroDaOrganizacao()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.editadoEm").doesNotExist())
                .andExpect(jsonPath("$.versao").doesNotExist());
    }

    @Test
    @DisplayName("RS-33: a aprovação e a consulta de análise não escrevem a observação nem o e-mail do responsável no log")
    void aprovarEConsultarAnalise_naoDevemEscreverDadosNoLog(CapturedOutput saida) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("zuleica.log@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE",
                null);
        Cookie admin = sessaoDoAdmin();
        String observacao = "Observação sigilosa Zuleica 7781 conferida.";

        mvc.perform(aprovar(admin, id, aprovacao(versaoNaAnalise(admin, id), observacao))).andExpect(status().isOk());
        mvc.perform(aprovar(admin, id, aprovacao(0, "Conferido"))).andExpect(status().isBadRequest());

        assertThat(saida.getAll()).doesNotContain("zuleica.log@exemplo.com", observacao, "Observação sigilosa");
    }

    // ---------- segurança comum aos endpoints protegidos ----------

    /** Verbo e caminho das operações protegidas de organização, com o corpo válido de cada uma. */
    private MockHttpServletRequestBuilder requisicao(String operacao, long organizacaoId) {
        String[] partes = operacao.split(" ", 2);
        MockHttpServletRequestBuilder builder = request(HttpMethod.valueOf(partes[0]),
                partes[1].replace("{id}", String.valueOf(organizacaoId)));
        if (operacao.startsWith("PUT")) {
            builder.contentType(MediaType.APPLICATION_JSON).content(json(dadosDaOrganizacao("Associação Nova Aurora")));
        } else if (operacao.endsWith("rejeicao")) {
            builder.contentType(MediaType.APPLICATION_JSON).content(json(motivo(MOTIVO)));
        } else if (operacao.endsWith("aprovacao")) {
            builder.contentType(MediaType.APPLICATION_JSON).content(json(aprovacao(0)));
        }
        return builder;
    }

    static Stream<String> operacoesProtegidas() {
        return Stream.of(
                "GET /api/organizacoes/minha",
                "PUT /api/organizacoes/minha",
                "GET /api/organizacoes",
                "POST /api/organizacoes/{id}/aprovacao",
                "POST /api/organizacoes/{id}/rejeicao",
                "GET /api/organizacoes/{id}/decisoes",
                "GET /api/organizacoes/{id}/analise");
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("operacoesProtegidas")
    @DisplayName("RS-09, RS-06: responde 401 sem sessão, mesmo com o token CSRF, e nada muda")
    void operacaoProtegida_deveResponder401_quandoSemSessao(String operacao) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);

        mvc.perform(requisicao(operacao, id).with(comTokenCsrf()))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(gravada.get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
    }

    static Stream<Arguments> perfisSemPermissao() {
        return Stream.of(
                Arguments.of("GET /api/organizacoes/minha", "CIDADAO"),
                Arguments.of("GET /api/organizacoes/minha", "ADMIN"),
                Arguments.of("PUT /api/organizacoes/minha", "CIDADAO"),
                Arguments.of("PUT /api/organizacoes/minha", "ADMIN"),
                Arguments.of("GET /api/organizacoes", "CIDADAO"),
                Arguments.of("GET /api/organizacoes", "ORGANIZACAO"),
                Arguments.of("POST /api/organizacoes/{id}/aprovacao", "CIDADAO"),
                Arguments.of("POST /api/organizacoes/{id}/aprovacao", "ORGANIZACAO"),
                Arguments.of("POST /api/organizacoes/{id}/rejeicao", "CIDADAO"),
                Arguments.of("POST /api/organizacoes/{id}/rejeicao", "ORGANIZACAO"),
                Arguments.of("GET /api/organizacoes/{id}/decisoes", "CIDADAO"),
                Arguments.of("GET /api/organizacoes/{id}/decisoes", "ORGANIZACAO"),
                Arguments.of("GET /api/organizacoes/{id}/analise", "CIDADAO"),
                Arguments.of("GET /api/organizacoes/{id}/analise", "ORGANIZACAO"));
    }

    @ParameterizedTest(name = "{0} com {1}")
    @MethodSource("perfisSemPermissao")
    @DisplayName("RS-10, RF-08 / CA-6, RS-15: responde 403 para perfil sem permissão e nada muda")
    void operacaoProtegida_deveResponder403_quandoPerfilSemPermissao(String operacao, String perfil) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        long outro = inserirUsuario("outro@exemplo.com", perfil);
        if (perfil.equals("ORGANIZACAO")) {
            inserirOrganizacao(outro, "Associação Nova Aurora", "PENDENTE", null);
        }

        mvc.perform(requisicao(operacao, id).cookie(sessaoDe(outro)).with(comTokenCsrf()))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(gravada.get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
    }

    static Stream<String> operacoesDeEscrita() {
        return Stream.of(
                "PUT /api/organizacoes/minha",
                "POST /api/organizacoes/{id}/aprovacao",
                "POST /api/organizacoes/{id}/rejeicao");
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("operacoesDeEscrita")
    @DisplayName("RS-08: com sessão válida e sem o token CSRF, responde 403 e nada muda")
    void operacaoDeEscrita_deveResponder403_quandoSemTokenCsrf(String operacao) throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        Cookie sessao = operacao.startsWith("PUT") ? sessaoDe(responsavel) : sessaoDoAdmin();

        mvc.perform(requisicao(operacao, id).cookie(sessao))
                .andExpect(status().isForbidden());

        Map<String, Object> gravada = organizacaoNoBanco(id);
        assertThat(gravada.get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(gravada.get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
    }

    // ---------- fatia 4: nome da organização normalizado e comparado pela chave (RS-16, RS-35, RS-48) ----------

    private long organizacaoDe(String email) {
        return jdbc.queryForObject("SELECT o.id FROM organizacao o JOIN usuario u ON u.id = o.usuario_id WHERE u.email = ?",
                Long.class, email);
    }

    @Test
    @DisplayName("RS-16: o nome da organização é gravado e devolvido normalizado no cadastro (RF-03 / CA-13)")
    void cadastrar_deveGravarONomeNormalizado() throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "organizacao").put("nome", "\u202EColetivo\u00A0\u00A0Tra\u200Bvessia\t");

        mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Coletivo Travessia"));

        assertThat(organizacaoNoBanco(organizacaoDe("maria@exemplo.com")).get("nome")).isEqualTo("Coletivo Travessia");
    }

    static Stream<Arguments> nomesInvalidosDaOrganizacao() {
        return Stream.of(
                Arguments.of("só invisíveis", "\u200B\u202E\uFEFF", "Informe o nome da organização."),
                Arguments.of("1 letra e invisíveis", "A\u200B\u200B", "O nome deve ter de 2 a 120 caracteres."),
                Arguments.of("121 letras", "a".repeat(121), "O nome deve ter de 2 a 120 caracteres."),
                Arguments.of("sem letra", "123 456", "Escreva o nome com pelo menos uma letra."),
                Arguments.of("bruto com 201 caracteres", " ".repeat(100) + "a".repeat(101), null));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesInvalidosDaOrganizacao")
    @DisplayName("RS-16: nome da organização vazio, fora de 2 a 120, sem letra ou acima do teto bruto responde 400 em campos.organizacao.nome, sem criar conta (RF-03 / CA-13)")
    void cadastrar_deveResponder400_quandoNomeInvalidoDepoisDeNormalizar(String caso, String nome, String mensagem) throws Exception {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "organizacao").put("nome", nome);
        long usuarios = contarUsuarios();

        MvcResult resultado = mvc.perform(pedidoDeCadastro(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos['organizacao.nome']").exists())
                .andReturn();

        if (mensagem != null) {
            assertThat((String) JsonPath.read(resultado.getResponse().getContentAsString(), "$.campos['organizacao.nome']"))
                    .isEqualTo(mensagem);
        }
        assertThat(contarUsuarios()).isEqualTo(usuarios);
        assertThat(contarOrganizacoes()).isZero();
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesInvalidosDaOrganizacao")
    @DisplayName("RS-16: nome vazio, fora de 2 a 120, sem letra ou acima do teto bruto depois de normalizado responde 400 em campos.nome na edição, e nada muda (RF-07 / CA-4)")
    void atualizarMinha_deveResponder400_quandoNomeInvalidoDepoisDeNormalizar(String caso, String nome, String mensagem)
            throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);

        MvcResult resultado = mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao(nome)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.nome").exists())
                .andReturn();

        if (mensagem != null) {
            assertThat((String) JsonPath.read(resultado.getResponse().getContentAsString(), "$.campos.nome")).isEqualTo(mensagem);
        }
        assertThat(organizacaoNoBanco(id).get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(organizacaoNoBanco(id).get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"COLETIVO TRAVÉSSIA", "coletivo-travessia", "Coletivo\u200B  Travessia!"})
    @DisplayName("RS-35: nome de mesma chave em organização aprovada é aceito e o nome gravado não muda (RF-07 / CA-2)")
    void atualizarMinha_deveAceitarSemMudarONome_quandoAprovadaEnviaNomeDeMesmaChave(String nome) throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao(nome)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Coletivo Travessia"))
                .andExpect(jsonPath("$.status").value("APROVADA"));

        assertThat(organizacaoNoBanco(id).get("nome")).isEqualTo("Coletivo Travessia");
        assertThat(organizacaoNoBanco(id).get("descricao")).isEqualTo(DESCRICAO);
    }

    @Test
    @DisplayName("RS-35: em organização aprovada, nome com outro número é outra chave e responde 400 em campos.nome (RF-07 / CA-6)")
    void atualizarMinha_deveResponder400_quandoAprovadaMudaONumeroDoNome() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosDaOrganizacao("Coletivo Travessia 2")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.nome").value("O nome não pode ser alterado depois da aprovação."));

        assertThat(organizacaoNoBanco(id).get("nome")).isEqualTo("Coletivo Travessia");
    }

    @Test
    @DisplayName("RS-48: o aviso de nome repetido da análise compara pela chave, dos dois lados: hífen, espaços e invisíveis não escondem a repetição, e outro número não é repetição (RF-08 / CA-21)")
    void consultarAnalise_deveCompararONomePelaChave() throws Exception {
        inserirOrganizacao(inserirUsuario("a@exemplo.com", "ORGANIZACAO"), "Coletivo-Travessia", "APROVADA", null);
        long analisada = inserirOrganizacao(inserirUsuario("b@exemplo.com", "ORGANIZACAO"), "Coletivo  Travessia\u200B", "PENDENTE",
                null);
        inserirOrganizacao(inserirUsuario("c@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia 2", "PENDENTE", null);

        consultarAnalise(sessaoDoAdmin(), analisada)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nomesRepetidos.length()").value(1))
                .andExpect(jsonPath("$.nomesRepetidos[0].nome").value("Coletivo-Travessia"));
    }

    // ---------- fatia 6: filtro "Conta excluída" (UC-25) ----------

    @Test
    @DisplayName("RF-08 / CA-33: contaExcluida=true responde 200 com as organizações sem responsável")
    void listar_deveTrazerSoAsSemResponsavel_quandoContaExcluida() throws Exception {
        inserirOrganizacao(inserirUsuario("a@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        long aprovadaSemResponsavel = inserirOrganizacao(null, "Grupo Sem Responsável", "APROVADA", null);
        inserirOrganizacao(null, "Rede Sem Dona", "REJEITADA", MOTIVO);
        Cookie admin = sessaoDoAdmin();

        // o status do pedido não filtra (UC-25)
        mvc.perform(get("/api/organizacoes").param("contaExcluida", "true").param("status", "PENDENTE").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(2))
                .andExpect(jsonPath("$.conteudo[0].id").value((int) aprovadaSemResponsavel))
                .andExpect(jsonPath("$.conteudo[0].nome").value("Grupo Sem Responsável"))
                .andExpect(jsonPath("$.conteudo[0].status").value("APROVADA"))
                .andExpect(jsonPath("$.conteudo[1].nome").value("Rede Sem Dona"))
                .andExpect(jsonPath("$.conteudo[0].email").doesNotExist())
                .andExpect(jsonPath("$.conteudo[0].usuario").doesNotExist())
                .andExpect(content().string(not(containsString("Coletivo Travessia"))));
        mvc.perform(get("/api/organizacoes").param("contaExcluida", "false").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(1))
                .andExpect(jsonPath("$.conteudo[0].nome").value("Coletivo Travessia"));
    }

    @Test
    @DisplayName("RF-08 / CA-33: contaExcluida=true traz contaExcluidaEm em cada item, e a lista sem o filtro o traz nulo")
    void listar_deveTrazerContaExcluidaEm_soNasDeContaExcluida() throws Exception {
        long joana = gravarUsuario("Joana Lima", "joana@exemplo.com", "Tsugira#2026a", "ORGANIZACAO");
        long excluidaAgora = inserirOrganizacao(joana, "Coletivo Travessia", "APROVADA", null);
        // sem responsável desde antes da V4_1: a data da exclusão não é conhecida
        long excluidaAntes = inserirOrganizacao(null, "Grupo Sem Responsável", "PENDENTE", null);
        inserirOrganizacao(inserirUsuario("rita@exemplo.com", "ORGANIZACAO"), "Rede Ponte Aberta", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();
        LocalDateTime antes = LocalDateTime.now(relogio);
        mvc.perform(post("/api/usuarios/eu/exclusao").cookie(entrar("joana@exemplo.com", "Tsugira#2026a")).with(comTokenCsrf())
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("senhaAtual", "Tsugira#2026a"))))
                .andExpect(status().isNoContent());

        String comFiltro = mvc.perform(get("/api/organizacoes").param("contaExcluida", "true").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(2))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        List<Map<String, Object>> itens = JsonPath.read(comFiltro, "$.conteudo");
        assertThat(itens).allSatisfy(item -> assertThat(item).containsKey("contaExcluidaEm"));
        Map<String, Object> agora = itens.stream().filter(i -> ((Number) i.get("id")).longValue() == excluidaAgora).findFirst()
                .orElseThrow();
        Map<String, Object> semData = itens.stream().filter(i -> ((Number) i.get("id")).longValue() == excluidaAntes).findFirst()
                .orElseThrow();
        // DATETIME sem fração: a data gravada fica a menos de 1 segundo do relógio do servidor
        assertThat(LocalDateTime.parse((String) agora.get("contaExcluidaEm"))).isCloseTo(antes, within(1, ChronoUnit.SECONDS));
        assertThat(semData.get("contaExcluidaEm")).isNull();

        String semFiltro = mvc.perform(get("/api/organizacoes").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElementos").value(1))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        List<Map<String, Object>> comResponsavel = JsonPath.read(semFiltro, "$.conteudo");
        assertThat(comResponsavel).allSatisfy(item -> {
            assertThat(item).containsKey("contaExcluidaEm");
            assertThat(item.get("contaExcluidaEm")).isNull();
        });
    }

    @ParameterizedTest(name = "contaExcluida={0}")
    @ValueSource(strings = {"talvez", "sim", "2"})
    @DisplayName("RS-16: contaExcluida inválido responde 400")
    void listar_deveResponder400_quandoContaExcluidaInvalido(String valor) throws Exception {
        mvc.perform(get("/api/organizacoes").param("contaExcluida", valor).cookie(sessaoDoAdmin()))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    @DisplayName("RF-08 / CA-33, RS-10: a lista de conta excluída é só do ADMIN")
    void listar_deveResponder403_quandoContaExcluidaSemSerAdmin() throws Exception {
        inserirOrganizacao(null, "Grupo Sem Responsável", "APROVADA", null);

        mvc.perform(get("/api/organizacoes").param("contaExcluida", "true")
                        .cookie(sessaoDe(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"))))
                .andExpect(status().isForbidden())
                .andExpect(content().string(not(containsString("Grupo Sem Responsável"))));
        mvc.perform(get("/api/organizacoes").param("contaExcluida", "true"))
                .andExpect(status().isUnauthorized());
    }

    // ---------- fatia 6: CNPJ (RS-52, ADR-039) ----------

    private static final String CNPJ = "11222333000181";
    private static final String CNPJ_FORMATADO = "11.222.333/0001-81";
    private static final String CNPJ_ALFANUMERICO = "12ABC34501DE35";
    private static final String CNPJ_DA_FILIAL = "11222333000262";
    private static final String MENSAGEM_CNPJ = "CNPJ inválido. Confira os números e as letras ou deixe o campo em branco.";

    private static Map<String, Object> dadosComCnpj(String nome, Object cnpj) {
        Map<String, Object> dados = dadosDaOrganizacao(nome);
        dados.put("cnpj", cnpj);
        return dados;
    }

    private static Map<String, Object> cadastroComCnpj(Object cnpj) {
        Map<String, Object> corpo = cadastroDaOrganizacao();
        parte(corpo, "organizacao").put("cnpj", cnpj);
        return corpo;
    }

    private void gravarCnpj(long organizacaoId, String cnpj) {
        jdbc.update("UPDATE organizacao SET cnpj = ? WHERE id = ?", cnpj, organizacaoId);
    }

    private Object cnpjNoBanco(long organizacaoId) {
        return organizacaoNoBanco(organizacaoId).get("cnpj");
    }

    /** Organização PENDENTE com CNPJ e responsável; devolve o id. */
    private long pendenteComCnpj(String email, String nome, String cnpj) {
        long id = inserirOrganizacao(inserirUsuario(email, "ORGANIZACAO"), nome, "PENDENTE", null);
        gravarCnpj(id, cnpj);
        return id;
    }

    private void aprovarComOCnpj(Cookie admin, long id) throws Exception {
        aprovarComAVersaoDaAnalise(admin, id, OBSERVACAO, "CONTATO", "CNPJ_CONFERIDO");
    }

    static Stream<Arguments> cnpjsInvalidos() {
        return Stream.of(
                Arguments.of("dígito errado", "11222333000182"),
                Arguments.of("13 posições", "1122233300018"),
                Arguments.of("letra nos dígitos", "12ABC34501DE3A"),
                Arguments.of("posições iguais", "11111111111111"),
                Arguments.of("31 caracteres", CNPJ_FORMATADO + " ".repeat(13)));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("cnpjsInvalidos")
    @DisplayName("RS-52, RS-16: CNPJ inválido responde 400 em campos.cnpj, no cadastro e no perfil, e nada é gravado")
    void cnpjInvalido_deveResponder400NoCampo_noCadastroENoPerfil(String caso, String cnpj) throws Exception {
        long responsavel = inserirUsuario("joao@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Associação Nova Aurora", "PENDENTE", null);
        long organizacoes = contarOrganizacoes();

        mvc.perform(pedidoDeCadastro(cadastroComCnpj(cnpj)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['organizacao.cnpj']").value(MENSAGEM_CNPJ));
        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosComCnpj("Associação Nova Aurora", cnpj)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.cnpj").value(MENSAGEM_CNPJ));

        assertThat(contarOrganizacoes()).isEqualTo(organizacoes);
        assertThat(contarUsuarios()).isEqualTo(1);
        assertThat(cnpjNoBanco(id)).isNull();
        assertThat(organizacaoNoBanco(id).get("descricao")).isEqualTo(DESCRICAO_ANTIGA);
    }

    @Test
    @DisplayName("RS-52, RS-16 (SG-10): o CNPJ válido com 30 caracteres brutos é aceito e gravado normalizado")
    void cnpjCom30Caracteres_deveSerAceito() throws Exception {
        long responsavel = inserirUsuario("joao@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Associação Nova Aurora", "PENDENTE", null);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosComCnpj("Associação Nova Aurora", CNPJ_FORMATADO + " ".repeat(12))))
                .andExpect(status().isOk());

        assertThat(cnpjNoBanco(id)).isEqualTo(CNPJ);
    }

    @ParameterizedTest(name = "cnpj {0}")
    @ValueSource(strings = {"ausente", "nulo", "vazio", "espaços"})
    @DisplayName("RS-52: cadastro e perfil sem CNPJ são aceitos")
    void semCnpj_deveSerAceito_noCadastroENoPerfil(String caso) throws Exception {
        Object cnpj = switch (caso) {
            case "nulo" -> null;
            case "vazio" -> "";
            case "espaços" -> "   ";
            default -> AUSENTE;
        };
        Map<String, Object> cadastro = cadastroDaOrganizacao();
        Map<String, Object> perfil = dadosDaOrganizacao("Associação Nova Aurora");
        if (cnpj != AUSENTE) {
            parte(cadastro, "organizacao").put("cnpj", cnpj);
            perfil.put("cnpj", cnpj);
        }
        long responsavel = inserirUsuario("joao@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Associação Nova Aurora", "PENDENTE", null);
        gravarCnpj(id, CNPJ);

        mvc.perform(pedidoDeCadastro(cadastro)).andExpect(status().isCreated());
        mvc.perform(atualizarMinha(sessaoDe(responsavel), perfil)).andExpect(status().isOk());

        assertThat(jdbc.queryForObject("SELECT cnpj FROM organizacao WHERE nome = 'Coletivo Travessia'", String.class)).isNull();
        assertThat(cnpjNoBanco(id)).isNull();
    }

    @Test
    @DisplayName("RS-52: o CNPJ é gravado sem pontuação e em maiúsculas")
    void cnpj_deveSerGravadoNormalizado() throws Exception {
        long responsavel = inserirUsuario("joao@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Associação Nova Aurora", "PENDENTE", null);

        mvc.perform(pedidoDeCadastro(cadastroComCnpj(" " + CNPJ_FORMATADO + " "))).andExpect(status().isCreated());
        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosComCnpj("Associação Nova Aurora", "12.abc.345/01de-35")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cnpj").value(CNPJ_ALFANUMERICO));

        assertThat(jdbc.queryForObject("SELECT cnpj FROM organizacao WHERE nome = 'Coletivo Travessia'", String.class))
                .isEqualTo(CNPJ);
        assertThat(cnpjNoBanco(id)).isEqualTo(CNPJ_ALFANUMERICO);
    }

    @Test
    @DisplayName("RS-52: CNPJ já usado por outra organização é aceito, com a mesma resposta")
    void cnpjRepetido_deveSerAceito_comAMesmaResposta() throws Exception {
        String semRepeticao = mvc.perform(pedidoDeCadastro(cadastroComCnpj(CNPJ_ALFANUMERICO)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        pendenteComCnpj("dona.antiga@exemplo.com", "Rede Ponte Aberta", CNPJ);
        Map<String, Object> outroCadastro = cadastroComCnpj(CNPJ);
        parte(outroCadastro, "responsavel").put("email", "joao@exemplo.com");
        parte(outroCadastro, "organizacao").put("nome", "Coletivo Travessia Recife");

        String comRepeticao = mvc.perform(pedidoDeCadastro(outroCadastro))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(JsonPath.<Object>read(comRepeticao, "$.status")).isEqualTo(JsonPath.read(semRepeticao, "$.status"));
        assertThat(comRepeticao).doesNotContain("Rede Ponte Aberta", "repetid", CNPJ);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM organizacao WHERE cnpj = ?", Long.class, CNPJ)).isEqualTo(2);
    }

    @Test
    @DisplayName("RS-52, RS-22: o número do CNPJ só aparece para a própria organização e para o ADMIN")
    void numeroDoCnpj_soParaAPropriaOrganizacaoEOAdmin() throws Exception {
        String doCadastro = mvc.perform(pedidoDeCadastro(cadastroComCnpj(CNPJ)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        long responsavel = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'maria@exemplo.com'", Long.class);
        long id = jdbc.queryForObject("SELECT id FROM organizacao WHERE usuario_id = ?", Long.class, responsavel);
        Cookie admin = sessaoDoAdmin();
        aprovarComOCnpj(admin, id);
        long oportunidade = gravarOportunidade(id, "Oficina de currículo", "Empreendedorismo", "MULHERES", "Recife");

        // a rota do cadastro é pública: a resposta não traz o número (OrganizacaoResponse.semCnpj)
        assertThat(doCadastro).doesNotContain(CNPJ, "\"cnpj\":\"");
        mvc.perform(get("/api/organizacoes/minha").cookie(sessaoDe(responsavel)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.cnpj").value(CNPJ));
        mvc.perform(get("/api/organizacoes").cookie(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.conteudo[0].cnpj").value(CNPJ));
        consultarAnalise(admin, id).andExpect(status().isOk()).andExpect(jsonPath("$.organizacao.cnpj").value(CNPJ));
        String doDetalhe = mvc.perform(get("/api/oportunidades/{id}", oportunidade))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        String daBusca = mvc.perform(get("/api/oportunidades"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(doDetalhe).doesNotContain(CNPJ, "\"cnpj\"");
        assertThat(daBusca).doesNotContain(CNPJ, "\"cnpj\"");
    }

    @Test
    @DisplayName("RS-52: trocar o CNPJ depois da aprovação tira o selo na hora, e voltar ao número conferido o devolve")
    void selo_deveSumirETrocarComOCnpjGravado() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        gravarCnpj(id, CNPJ);
        aprovarComOCnpj(sessaoDoAdmin(), id);
        long oportunidade = gravarOportunidade(id, "Oficina de currículo", "Empreendedorismo", "MULHERES", "Recife");
        String hoje = hoje().toString();
        Map<String, Object> mesmosDados = dadosComCnpj("Coletivo Travessia", CNPJ_ALFANUMERICO);
        mesmosDados.put("descricao", DESCRICAO_ANTIGA);
        mesmosDados.put("cidade", "Olinda");
        mesmosDados.put("link", LINK_ANTIGO);

        mvc.perform(get("/api/oportunidades/{id}", oportunidade))
                .andExpect(status().isOk()).andExpect(jsonPath("$.cnpjConferidoEm").value(hoje));
        mvc.perform(atualizarMinha(sessaoDe(responsavel), mesmosDados))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APROVADA"));
        mvc.perform(get("/api/oportunidades/{id}", oportunidade))
                .andExpect(status().isOk()).andExpect(jsonPath("$.cnpjConferidoEm").doesNotExist());
        mesmosDados.put("cnpj", CNPJ_FORMATADO);
        mvc.perform(atualizarMinha(sessaoDe(responsavel), mesmosDados)).andExpect(status().isOk());
        mvc.perform(get("/api/oportunidades/{id}", oportunidade))
                .andExpect(status().isOk()).andExpect(jsonPath("$.cnpjConferidoEm").value(hoje));
    }

    @Test
    @DisplayName("RF-16 / CA-14, RS-52: sem a conferência do CNPJ, ou sem CNPJ, o detalhe não traz o selo")
    void selo_naoDeveAparecer_semAConferenciaOuSemCnpj() throws Exception {
        long comCnpjSemConferencia = pendenteComCnpj("maria@exemplo.com", "Coletivo Travessia", CNPJ);
        long semCnpj = inserirOrganizacao(inserirUsuario("joao@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora", "PENDENTE",
                null);
        Cookie admin = sessaoDoAdmin();
        aprovarComAVersaoDaAnalise(admin, comCnpjSemConferencia, OBSERVACAO, "CONTATO");
        aprovarComAVersaoDaAnalise(admin, semCnpj, OBSERVACAO, "CONTATO");

        for (long organizacao : List.of(comCnpjSemConferencia, semCnpj)) {
            long oportunidade = gravarOportunidade(organizacao, "Oficina " + organizacao, "Empreendedorismo", "MULHERES", "Recife");
            mvc.perform(get("/api/oportunidades/{id}", oportunidade))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.cnpjConferidoEm").doesNotExist());
        }
    }

    static Stream<Arguments> conferenciasDoCnpjRecusadas() {
        return Stream.of(
                Arguments.of("só a caixa do CNPJ, com CNPJ gravado", CNPJ, List.of("CNPJ_CONFERIDO"),
                        "Marque pelo menos um item além do CNPJ."),
                Arguments.of("só a caixa do CNPJ, repetida, sem CNPJ gravado", null, List.of("CNPJ_CONFERIDO", "CNPJ_CONFERIDO"),
                        "Marque pelo menos um item além do CNPJ."),
                Arguments.of("a caixa do CNPJ com outra, sem CNPJ gravado", null, List.of("CONTATO", "CNPJ_CONFERIDO"),
                        "Esta organização não informou CNPJ."));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("conferenciasDoCnpjRecusadas")
    @DisplayName("RS-52, RS-15: a conferência do CNPJ sem CNPJ gravado responde 400, e sozinha não aprova")
    void conferenciaDoCnpj_deveResponder400_semCnpjOuSozinha(String caso, String cnpjGravado, List<String> conferencias,
            String mensagem) throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        gravarCnpj(id, cnpjGravado);
        Cookie admin = sessaoDoAdmin();
        Map<String, Object> corpo = aprovacao(versaoNaAnalise(admin, id));
        corpo.put("conferencias", conferencias);

        mvc.perform(aprovar(admin, id, corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.conferencias").value(mensagem));

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
    }

    @Test
    @DisplayName("RS-52, RS-12: a aprovação guarda a cópia do CNPJ gravado, e o selo não vem do corpo")
    void aprovacao_deveGuardarACopiaDoCnpjGravado_ignorandoOCorpo() throws Exception {
        long id = pendenteComCnpj("maria@exemplo.com", "Coletivo Travessia", CNPJ);
        long semCnpj = inserirOrganizacao(inserirUsuario("joao@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora", "PENDENTE",
                null);
        Cookie admin = sessaoDoAdmin();
        Map<String, Object> corpo = aprovacao(versaoNaAnalise(admin, id), OBSERVACAO, "CONTATO", "CNPJ_CONFERIDO");
        corpo.put("cnpj", CNPJ_ALFANUMERICO);
        corpo.put("cnpjConferidoEm", "2020-01-01");
        Map<String, Object> corpoSemCnpj = aprovacao(versaoNaAnalise(admin, semCnpj), OBSERVACAO, "CONTATO");
        corpoSemCnpj.put("cnpj", CNPJ_ALFANUMERICO);
        corpoSemCnpj.put("cnpjConferidoEm", "2020-01-01");

        mvc.perform(aprovar(admin, id, corpo)).andExpect(status().isOk()).andExpect(jsonPath("$.cnpj").value(CNPJ));
        mvc.perform(aprovar(admin, semCnpj, corpoSemCnpj)).andExpect(status().isOk());

        assertThat(ultimaDecisaoNoBanco(id).get("cnpj")).isEqualTo(CNPJ);
        assertThat(conferenciasDaUltimaDecisao(id)).containsExactly("CNPJ_CONFERIDO", "CONTATO");
        assertThat(cnpjNoBanco(id)).isEqualTo(CNPJ);
        assertThat(ultimaDecisaoNoBanco(semCnpj).get("cnpj")).isNull();
        assertThat(cnpjNoBanco(semCnpj)).isNull();
        long oportunidade = gravarOportunidade(semCnpj, "Oficina de currículo", "Empreendedorismo", "MULHERES", "Recife");
        mvc.perform(get("/api/oportunidades/{id}", oportunidade)).andExpect(jsonPath("$.cnpjConferidoEm").doesNotExist());
    }

    @Test
    @DisplayName("RS-52: a rejeição guarda a cópia do CNPJ gravado")
    void rejeicao_deveGuardarACopiaDoCnpjGravado() throws Exception {
        long id = pendenteComCnpj("maria@exemplo.com", "Coletivo Travessia", CNPJ);

        mvc.perform(rejeitar(sessaoDoAdmin(), id, motivo(MOTIVO))).andExpect(status().isOk());

        assertThat(ultimaDecisaoNoBanco(id).get("cnpj")).isEqualTo(CNPJ);
    }

    @Test
    @DisplayName("RS-52: aprovar com a conferência um CNPJ que outra organização com selo já tem responde 409, e nada é gravado")
    void aprovacao_deveResponder409_quandoOutraJaTemOSeloDoCnpj() throws Exception {
        long primeira = pendenteComCnpj("maria@exemplo.com", "Coletivo Travessia", CNPJ);
        long imitacao = pendenteComCnpj("joao@exemplo.com", "Coletivo Travessia Recife", CNPJ);
        Cookie admin = sessaoDoAdmin();
        aprovarComOCnpj(admin, primeira);
        long decisoes = contarDecisoes();
        Object versao = organizacaoNoBanco(imitacao).get("versao");

        mvc.perform(aprovar(admin, imitacao, aprovacao(versaoNaAnalise(admin, imitacao), OBSERVACAO, "CONTATO", "CNPJ_CONFERIDO")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Este CNPJ já foi conferido para outra organização: Coletivo Travessia. "
                        + "Confira os dados antes de aprovar."));

        assertThat(organizacaoNoBanco(imitacao).get("status")).isEqualTo("PENDENTE");
        assertThat(organizacaoNoBanco(imitacao).get("versao")).isEqualTo(versao);
        assertThat(contarDecisoes()).isEqualTo(decisoes);
        // sem a conferência do CNPJ, a mesma aprovação é aceita, sem selo
        aprovarComAVersaoDaAnalise(admin, imitacao, OBSERVACAO, "CONTATO");
    }

    @Test
    @DisplayName("RS-52: organização de conta excluída não segura o CNPJ conferido")
    void contaExcluida_naoDeveSegurarOCnpjConferido() throws Exception {
        long antiga = pendenteComCnpj("maria@exemplo.com", "Coletivo Travessia", CNPJ);
        Cookie admin = sessaoDoAdmin();
        aprovarComOCnpj(admin, antiga);
        // ADR-014: a conta da responsável foi excluída e a organização ficou sem responsável
        jdbc.update("UPDATE organizacao SET usuario_id = NULL WHERE id = ?", antiga);
        long nova = pendenteComCnpj("joao@exemplo.com", "Coletivo Travessia Novo", CNPJ);

        aprovarComOCnpj(admin, nova);

        assertThat(organizacaoNoBanco(nova).get("status")).isEqualTo("APROVADA");
        assertThat(ultimaDecisaoNoBanco(nova).get("cnpj")).isEqualTo(CNPJ);
    }

    @Test
    @DisplayName("RS-52, RS-15: trocar o CNPJ entre a análise e a aprovação responde 409 pela versão")
    void trocaDeCnpjDepoisDaAnalise_deveResponder409PelaVersao() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacao(responsavel, "Coletivo Travessia", "PENDENTE", null);
        gravarCnpj(id, CNPJ);
        Cookie admin = sessaoDoAdmin();
        long versaoVista = versaoNaAnalise(admin, id);
        Map<String, Object> outroCnpj = dadosComCnpj("Coletivo Travessia", CNPJ_ALFANUMERICO);
        mvc.perform(atualizarMinha(sessaoDe(responsavel), outroCnpj)).andExpect(status().isOk());

        mvc.perform(aprovar(admin, id, aprovacao(versaoVista, OBSERVACAO, "CONTATO", "CNPJ_CONFERIDO")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(MENSAGEM_VERSAO));

        assertThat(contarDecisoes()).isZero();
        assertThat(cnpjNoBanco(id)).isEqualTo(CNPJ_ALFANUMERICO);
    }

    @Test
    @DisplayName("RS-52, RS-48: a consulta de análise traz o CNPJ e avisa quando outra organização tem o mesmo número ou a mesma raiz, inclusive a de conta excluída")
    void consultarAnalise_deveAvisarDoCnpjRepetido() throws Exception {
        long analisada = pendenteComCnpj("maria@exemplo.com", "Coletivo Travessia", CNPJ);
        long mesmoNumero = pendenteComCnpj("joao@exemplo.com", "Associação Nova Aurora", CNPJ);
        jdbc.update("UPDATE organizacao SET status = 'APROVADA' WHERE id = ?", mesmoNumero);
        long filial = inserirOrganizacao(null, "Filial Travessia", "REJEITADA", MOTIVO);
        gravarCnpj(filial, CNPJ_DA_FILIAL);
        pendenteComCnpj("carlos@exemplo.com", "Rede Ponte Aberta", "99988777000173");
        long semCnpj = inserirOrganizacao(inserirUsuario("lia@exemplo.com", "ORGANIZACAO"), "Grupo Sem CNPJ", "PENDENTE", null);
        Cookie admin = sessaoDoAdmin();

        consultarAnalise(admin, analisada)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.organizacao.cnpj").value(CNPJ))
                .andExpect(jsonPath("$.cnpjsRepetidos.length()").value(2))
                .andExpect(jsonPath("$.cnpjsRepetidos[0].nome").value("Associação Nova Aurora"))
                .andExpect(jsonPath("$.cnpjsRepetidos[0].status").value("APROVADA"))
                .andExpect(jsonPath("$.cnpjsRepetidos[1].nome").value("Filial Travessia"))
                .andExpect(jsonPath("$.cnpjsRepetidos[1].status").value("REJEITADA"));
        consultarAnalise(admin, semCnpj)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cnpjsRepetidos").isEmpty());
    }

    @Test
    @DisplayName("RS-33, RS-52: o cadastro, o perfil e a aprovação com CNPJ não escrevem o número no log")
    void cnpj_naoDeveIrParaOLog(CapturedOutput saida) throws Exception {
        mvc.perform(pedidoDeCadastro(cadastroComCnpj(CNPJ_FORMATADO))).andExpect(status().isCreated());
        long id = jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
        mvc.perform(pedidoDeCadastro(cadastroComCnpj("11222333000182"))).andExpect(status().isBadRequest());
        aprovarComOCnpj(sessaoDoAdmin(), id);

        assertThat(saida.getAll()).doesNotContain(CNPJ, CNPJ_FORMATADO, "11222333000182");
    }

    // ---------- cidade pela lista do IBGE (UC-02, UC-13, UC-14, UC-25, UC-44; RS-12, RS-16, RS-48, RS-57) ----------

    private static final String CIDADE_FORA_DA_LISTA = "Escolha uma cidade da lista.";
    private static final String SEM_CIDADE = "Informe a cidade.";

    /** Organização gravada direto no banco com a cidade, a UF e o código dados (código nulo é o dado antigo). */
    private long inserirOrganizacaoComCidade(Long usuarioId, String nome, String status, String cidade, String uf,
            Integer codigo) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, codigo_ibge, link, status, criado_em) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())",
                usuarioId, nome, DESCRICAO_ANTIGA, cidade, uf, codigo, LINK_ANTIGO, status);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    /** Oportunidade disponível e aberta, gravada direto no banco, com a cidade, a UF e o código dados. */
    private long inserirOportunidadeComCidade(long organizacaoId, String cidade, String uf, Integer codigo) {
        LocalDate prazo = hoje().plusDays(30);
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, codigo_ibge, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "SELECT ?, id, 'Oficina de currículo', 'Oficina gratuita para montar o primeiro currículo.', 'GERAL', "
                + "'PRESENCIAL', ?, ?, ?, 'Rua da Aurora, 100', ?, 30, NULL, false, ?, NOW(), 'oficinadecurriculo' "
                + "FROM categoria WHERE nome = 'Inclusão digital'",
                organizacaoId, cidade, uf, codigo, prazo, prazo.plusDays(5).atTime(14, 0));
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    /** O campo da cidade nos erros: no cadastro, com o caminho completo do corpo (UC-02). */
    private static String campoDaCidade(String operacao) {
        return "cadastro".equals(operacao) ? "$.campos['organizacao.cidade']" : "$.campos.cidade";
    }

    /** O responsável da organização que edita o perfil nos testes da edição: "Olinda", PE, com o código. */
    private long responsavelComOlinda() {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        inserirOrganizacaoComCidade(responsavel, "Coletivo Travessia", "PENDENTE", "Olinda", "PE", 2609600);
        return responsavel;
    }

    private long organizacaoDe(long usuarioId) {
        return jdbc.queryForObject("SELECT id FROM organizacao WHERE usuario_id = ?", Long.class, usuarioId);
    }

    /**
     * Cadastro (UC-02) ou edição do perfil (UC-14) com a cidade e a UF dadas; corpo a mais entra na parte da organização.
     * Na edição, a organização da sessão é a de responsavelComOlinda, criada antes.
     */
    private MvcResult enviarCidade(String operacao, Long responsavel, Object cidade, String uf, Map<String, Object> aMais)
            throws Exception {
        Map<String, Object> dados = dadosDaOrganizacao("Coletivo Travessia");
        dados.put("cidade", cidade);
        dados.put("uf", uf);
        dados.putAll(aMais);
        if ("cadastro".equals(operacao)) {
            Map<String, Object> corpo = cadastroDaOrganizacao();
            corpo.put("organizacao", dados);
            return mvc.perform(pedidoDeCadastro(corpo)).andReturn();
        }
        return mvc.perform(atualizarMinha(sessaoDe(responsavel), dados)).andReturn();
    }

    private MvcResult enviarCidade(String operacao, Long responsavel, Object cidade, String uf) throws Exception {
        return enviarCidade(operacao, responsavel, cidade, uf, Map.of());
    }

    /** O id da organização gravada pela operação: a do cadastro sai da resposta. */
    private static long idDaResposta(MvcResult resultado) throws Exception {
        return ((Number) JsonPath.read(resultado.getResponse().getContentAsString(), "$.id")).longValue();
    }

    private static void semCodigoDoIbge(String corpo) {
        assertThat(corpo).doesNotContain("codigoIbge", "codigo_ibge", "municipio", "2611606", "2609600", "3545803", "3515103",
                "5002209", "2602308");
    }

    static Stream<Arguments> cidadesQueResolvem() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("cadastro", "perfil")) {
            casos.add(Arguments.of(operacao, "recife", "PE", "Recife", 2611606));
            casos.add(Arguments.of(operacao, "RECIFE", "PE", "Recife", 2611606));
            casos.add(Arguments.of(operacao, "  Recife ", "PE", "Recife", 2611606));
            casos.add(Arguments.of(operacao, "Récife", "PE", "Recife", 2611606));
            casos.add(Arguments.of(operacao, "Santa Barbara d’Oeste", "SP", "Santa Bárbara d'Oeste", 3545803));
            casos.add(Arguments.of(operacao, "embu guacu", "SP", "Embu-Guaçu", 3515103));
            casos.add(Arguments.of(operacao, "Bonito", "MS", "Bonito", 5002209));
            casos.add(Arguments.of(operacao, "Bonito", "PE", "Bonito", 2602308));
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0}: \"{1}\" com {2} vira \"{3}\"")
    @MethodSource("cidadesQueResolvem")
    @DisplayName("RS-57, RS-16: a cidade é resolvida pela chave dentro da UF e gravada com o nome e o código da lista (RF-03 / CA-16, RF-07 / CA-8)")
    void cidade_deveSerResolvidaPelaChaveEGravadaComNomeECodigoDaLista(String operacao, String enviada, String uf,
            String nomeDaLista, int codigo) throws Exception {
        Long responsavel = "perfil".equals(operacao) ? responsavelComOlinda() : null;

        MvcResult resultado = enviarCidade(operacao, responsavel, enviada, uf);

        assertThat(resultado.getResponse().getStatus()).isEqualTo("cadastro".equals(operacao) ? 201 : 200);
        String corpo = resultado.getResponse().getContentAsString();
        assertThat((String) JsonPath.read(corpo, "$.cidade")).isEqualTo(nomeDaLista);
        assertThat((String) JsonPath.read(corpo, "$.uf")).isEqualTo(uf);
        assertThat((Boolean) JsonPath.read(corpo, "$.cidadeForaDaLista")).isFalse();
        semCodigoDoIbge(corpo);
        long id = "cadastro".equals(operacao) ? idDaResposta(resultado) : organizacaoDe(responsavel);
        assertThat(organizacaoNoBanco(id)).containsEntry("cidade", nomeDaLista).containsEntry("codigo_ibge", codigo);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"cadastro", "perfil"})
    @DisplayName("RS-57, RS-16: cidade que não existe e cidade de outra UF respondem o mesmo 400 no campo cidade (RF-03 / CA-16, RF-07 / CA-8)")
    void cidade_deveResponderOMesmo400_quandoNaoExisteOuEDeOutraUf(String operacao) throws Exception {
        Long responsavel = "perfil".equals(operacao) ? responsavelComOlinda() : null;
        Map<String, Object> antes = responsavel == null ? null : organizacaoNoBanco(organizacaoDe(responsavel));

        MvcResult inexistente = enviarCidade(operacao, responsavel, "Xyzópolis", "PE");
        MvcResult deOutraUf = enviarCidade(operacao, responsavel, "Salvador", "PE");

        for (MvcResult resultado : List.of(inexistente, deOutraUf)) {
            assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
            assertThat(resultado.getResponse().getContentType()).startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            assertThat((String) JsonPath.read(resultado.getResponse().getContentAsString(), campoDaCidade(operacao)))
                    .isEqualTo(CIDADE_FORA_DA_LISTA);
        }
        String corpo = inexistente.getResponse().getContentAsString();
        assertThat(deOutraUf.getResponse().getContentAsString()).isEqualTo(corpo);
        assertThat(corpo).doesNotContain("Xyzópolis", "Salvador", "BA", "Bahia");
        // RF-03 / CA-16: os outros casos de não encontrada recebem o mesmo corpo
        for (String[] caso : List.of(new String[] {"Olinda", "SP"}, new String[] {"Cidade Inventada", "PE"},
                new String[] {"Ceilândia", "DF"}, new String[] {"Recife 2", "PE"})) {
            assertThat(enviarCidade(operacao, responsavel, caso[0], caso[1]).getResponse().getContentAsString())
                    .as("%s com %s", caso[0], caso[1]).isEqualTo(corpo);
        }
        if (responsavel == null) {
            assertThat(contarUsuarios()).isZero();
            assertThat(contarOrganizacoes()).isZero();
        } else {
            assertThat(organizacaoNoBanco(organizacaoDe(responsavel))).isEqualTo(antes);
        }
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"cadastro", "perfil"})
    @DisplayName("RS-57, RS-16: o homônimo é decidido pela UF enviada: Bom Jesus com PI grava um código que começa por 22, e com RS, por 43")
    void cidade_deveDecidirOHomonimoPelaUf(String operacao) throws Exception {
        Long responsavel = "perfil".equals(operacao) ? responsavelComOlinda() : null;

        MvcResult comPiaui = enviarCidade(operacao, responsavel, "Bom Jesus", "PI");
        long id = responsavel == null ? idDaResposta(comPiaui) : organizacaoDe(responsavel);
        assertThat(String.valueOf(organizacaoNoBanco(id).get("codigo_ibge"))).startsWith("22");

        MvcResult comRioGrandeDoSul;
        if (responsavel == null) {
            Map<String, Object> corpo = cadastroDaOrganizacao();
            corpo.put("responsavel", corpoDeCadastro("Joana Lima", "joana@exemplo.com", SENHA, "1990-05-10"));
            parte(corpo, "organizacao").put("cidade", "Bom Jesus");
            parte(corpo, "organizacao").put("uf", "RS");
            comRioGrandeDoSul = mvc.perform(pedidoDeCadastro(corpo)).andExpect(status().isCreated()).andReturn();
            id = idDaResposta(comRioGrandeDoSul);
        } else {
            comRioGrandeDoSul = enviarCidade(operacao, responsavel, "Bom Jesus", "RS");
            assertThat(comRioGrandeDoSul.getResponse().getStatus()).isEqualTo(200);
        }
        assertThat(String.valueOf(organizacaoNoBanco(id).get("codigo_ibge"))).startsWith("43");
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"cadastro", "perfil"})
    @DisplayName("RS-12, RS-57: código do município e cidadeForaDaLista no corpo são ignorados (RF-03 / CA-16)")
    void cidade_deveIgnorarCodigoEMarcaDoCorpo(String operacao) throws Exception {
        Long responsavel = "perfil".equals(operacao) ? responsavelComOlinda() : null;
        Map<String, Object> aMais = new LinkedHashMap<>();
        aMais.put("codigoIbge", 2609600);
        aMais.put("codigo_ibge", 2609600);
        aMais.put("municipio", "Olinda");
        aMais.put("cidadeForaDaLista", true);

        MvcResult resultado = enviarCidade(operacao, responsavel, "Recife", "PE", aMais);

        assertThat(resultado.getResponse().getStatus()).isEqualTo("cadastro".equals(operacao) ? 201 : 200);
        String corpo = resultado.getResponse().getContentAsString();
        assertThat((String) JsonPath.read(corpo, "$.cidade")).isEqualTo("Recife");
        assertThat((Boolean) JsonPath.read(corpo, "$.cidadeForaDaLista")).isFalse();
        long id = "cadastro".equals(operacao) ? idDaResposta(resultado) : organizacaoDe(responsavel);
        assertThat(organizacaoNoBanco(id)).containsEntry("cidade", "Recife").containsEntry("codigo_ibge", 2611606);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"cadastro", "perfil"})
    @DisplayName("RS-57, RS-16: cidade de vários KB responde 400 no campo, sem repetir o valor (RF-03 / CA-16)")
    void cidade_deveResponder400SemRepetirOValor_quandoVariosKb(String operacao) throws Exception {
        Long responsavel = "perfil".equals(operacao) ? responsavelComOlinda() : null;
        Map<String, Object> antes = responsavel == null ? null : organizacaoNoBanco(organizacaoDe(responsavel));
        List<String> nomes = List.of("Petrolina", "Garanhuns", "Caruaru", "Itamaracá", "Arcoverde");
        StringBuilder enorme = new StringBuilder();
        for (int i = 0; enorme.length() < 4000; i++) {
            enorme.append(nomes.get(i % nomes.size())).append(' ');
        }
        String cidade = enorme.substring(0, 4000);

        MvcResult resultado = enviarCidade(operacao, responsavel, cidade, "PE");

        assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
        String corpo = resultado.getResponse().getContentAsString();
        assertThat((String) JsonPath.read(corpo, campoDaCidade(operacao))).isNotBlank();
        assertThat(corpo.length()).isLessThan(1000);
        assertThat(corpo).doesNotContain(nomes.toArray(String[]::new));
        if (responsavel == null) {
            assertThat(contarUsuarios()).isZero();
            assertThat(contarOrganizacoes()).isZero();
        } else {
            assertThat(organizacaoNoBanco(organizacaoDe(responsavel))).isEqualTo(antes);
        }
    }

    static Stream<Arguments> cidadesForaDaRegraDoCampo() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("cadastro", "perfil")) {
            for (String cidade : List.of("Recife 2", "Rec.", "81 99999-0000", "PIX: Recife", "Recife" + " ".repeat(195))) {
                casos.add(Arguments.of(operacao, cidade));
            }
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0}: \"{1}\"")
    @MethodSource("cidadesForaDaRegraDoCampo")
    @DisplayName("RS-16: a cidade da organização segue a regra da cidade da oportunidade (recusa; \"Recife\" e 195 espaços, 201 caracteres, responde 400 sem ser normalizada)")
    void cidade_deveSeguirARegraDaCidadeDaOportunidade_recusa(String operacao, String cidade) throws Exception {
        Long responsavel = "perfil".equals(operacao) ? responsavelComOlinda() : null;
        Map<String, Object> antes = responsavel == null ? null : organizacaoNoBanco(organizacaoDe(responsavel));

        MvcResult resultado = enviarCidade(operacao, responsavel, cidade, "PE");

        assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
        assertThat((String) JsonPath.read(resultado.getResponse().getContentAsString(), campoDaCidade(operacao)))
                .isEqualTo(CIDADE_FORA_DA_LISTA);
        if (responsavel == null) {
            assertThat(contarUsuarios()).isZero();
            assertThat(contarOrganizacoes()).isZero();
        } else {
            assertThat(organizacaoNoBanco(organizacaoDe(responsavel))).isEqualTo(antes);
        }
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"cadastro", "perfil"})
    @DisplayName("RS-16: a cidade da organização segue a regra da cidade da oportunidade (\"Recife\" e 194 espaços, 200 caracteres, é aceita e gravada como \"Recife\")")
    void cidade_deveSeguirARegraDaCidadeDaOportunidade_tetoDoValorBruto(String operacao) throws Exception {
        Long responsavel = "perfil".equals(operacao) ? responsavelComOlinda() : null;

        MvcResult resultado = enviarCidade(operacao, responsavel, "Recife" + " ".repeat(194), "PE");

        assertThat(resultado.getResponse().getStatus()).isEqualTo("cadastro".equals(operacao) ? 201 : 200);
        long id = "cadastro".equals(operacao) ? idDaResposta(resultado) : organizacaoDe(responsavel);
        assertThat(organizacaoNoBanco(id)).containsEntry("cidade", "Recife").containsEntry("codigo_ibge", 2611606);
    }

    static Stream<Arguments> cidadesVazias() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("cadastro", "perfil")) {
            casos.add(Arguments.of(operacao, null));
            casos.add(Arguments.of(operacao, ""));
            casos.add(Arguments.of(operacao, "   "));
            casos.add(Arguments.of(operacao, "​"));
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0}: [{1}]")
    @MethodSource("cidadesVazias")
    @DisplayName("RF-03 / CA-16, RF-07 / CA-8, RS-16: cidade ausente ou vazia depois de normalizada responde 400 com \"Informe a cidade.\" e nada é gravado")
    void cidade_deveResponder400InformeACidade_quandoAusenteOuVazia(String operacao, String cidade) throws Exception {
        Long responsavel = "perfil".equals(operacao) ? responsavelComOlinda() : null;
        Map<String, Object> antes = responsavel == null ? null : organizacaoNoBanco(organizacaoDe(responsavel));

        MvcResult resultado = enviarCidade(operacao, responsavel, cidade, "PE");

        assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
        assertThat((String) JsonPath.read(resultado.getResponse().getContentAsString(), campoDaCidade(operacao)))
                .isEqualTo(SEM_CIDADE);
        if (responsavel == null) {
            assertThat(contarUsuarios()).isZero();
            assertThat(contarOrganizacoes()).isZero();
        } else {
            assertThat(organizacaoNoBanco(organizacaoDe(responsavel))).isEqualTo(antes);
        }
    }

    @Test
    @DisplayName("RF-07 / CA-8, RS-57: com código, salvar com Olinda grava o nome e o código dela e a APROVADA continua APROVADA; Ceilândia e Recife com SP respondem 400 e nada muda")
    void atualizarMinha_deveConferirACidadeNaLista_quandoOrganizacaoComCodigo() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacaoComCidade(responsavel, "Coletivo Travessia", "APROVADA", "Recife", "PE", 2611606);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosComCidade("Olinda", "PE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidade").value("Olinda"))
                .andExpect(jsonPath("$.status").value("APROVADA"))
                .andExpect(jsonPath("$.editadoEm").exists())
                .andExpect(jsonPath("$.cidadeForaDaLista").value(false));
        assertThat(organizacaoNoBanco(id)).containsEntry("codigo_ibge", 2609600);
        Map<String, Object> antes = organizacaoNoBanco(id);

        for (Map<String, Object> dados : List.of(dadosComCidade("Ceilândia", "PE"), dadosComCidade("Olinda", "SP"))) {
            mvc.perform(atualizarMinha(sessaoDe(responsavel), dados))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.cidade").value(CIDADE_FORA_DA_LISTA));
        }
        assertThat(organizacaoNoBanco(id)).isEqualTo(antes);
    }

    private static Map<String, Object> dadosComCidade(String cidade, String uf) {
        Map<String, Object> dados = dadosDaOrganizacao("Coletivo Travessia");
        dados.put("cidade", cidade);
        dados.put("uf", uf);
        return dados;
    }

    @Test
    @DisplayName("RF-07 / CA-8, RS-16: dado antigo sem mudança é aceito e continua sinalizado; com a cidade da lista é corrigido; com outra UF responde 400")
    void atualizarMinha_deveTratarODadoAntigo() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long id = inserirOrganizacaoComCidade(responsavel, "Coletivo Travessia", "PENDENTE", "Recif", "PE", null);

        for (String mesmaCidade : List.of("Recif", "RECIF")) {
            mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosComCidade(mesmaCidade, "PE")))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.cidade").value("Recif"))
                    .andExpect(jsonPath("$.descricao").value(DESCRICAO))
                    .andExpect(jsonPath("$.cidadeForaDaLista").value(true));
            assertThat(organizacaoNoBanco(id)).containsEntry("cidade", "Recif").containsEntry("codigo_ibge", null);
        }
        Map<String, Object> antes = organizacaoNoBanco(id);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosComCidade("Recif", "SP")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.cidade").value(CIDADE_FORA_DA_LISTA));
        assertThat(organizacaoNoBanco(id)).isEqualTo(antes);

        mvc.perform(atualizarMinha(sessaoDe(responsavel), dadosComCidade("Recife", "PE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidade").value("Recife"))
                .andExpect(jsonPath("$.cidadeForaDaLista").value(false));
        assertThat(organizacaoNoBanco(id)).containsEntry("cidade", "Recife").containsEntry("codigo_ibge", 2611606);
    }

    @Test
    @DisplayName("RS-57: a marca sai nas respostas da própria organização, calculada no servidor (RF-07 / CA-9, RF-12 / CA-7, RF-13 / CA-11)")
    void marca_deveSairNasRespostasDaPropriaOrganizacao() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long organizacao = inserirOrganizacaoComCidade(responsavel, "Coletivo Travessia", "APROVADA", "Recife 2", "PE", null);
        long oportunidade = inserirOportunidadeComCidade(organizacao, "Recife 2", "PE", null);
        Cookie sessao = sessaoDe(responsavel);

        String perfil = mvc.perform(get("/api/organizacoes/minha").cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidade").value("Recife 2"))
                .andExpect(jsonPath("$.cidadeForaDaLista").value(true))
                .andReturn().getResponse().getContentAsString();
        String minhas = mvc.perform(get("/api/organizacoes/minha/oportunidades").cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].id").value(oportunidade))
                .andExpect(jsonPath("$.conteudo[0].cidadeForaDaLista").value(true))
                .andReturn().getResponse().getContentAsString();
        // a tela de edição sabe da marca pela lista de inscritos (UC-19), a chamada só da dona que ela já faz
        String inscricoes = mvc.perform(get("/api/inscricoes").param("oportunidadeId", String.valueOf(oportunidade)).cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidadeForaDaLista").value(true))
                .andReturn().getResponse().getContentAsString();

        String editado = mvc.perform(atualizarMinha(sessao, dadosComCidade("Recife", "PE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidadeForaDaLista").value(false))
                .andReturn().getResponse().getContentAsString();
        String perfilDepois = mvc.perform(get("/api/organizacoes/minha").cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidadeForaDaLista").value(false))
                .andReturn().getResponse().getContentAsString();

        for (String corpo : List.of(perfil, minhas, inscricoes, editado, perfilDepois)) {
            semCodigoDoIbge(corpo);
        }
    }

    @Test
    @DisplayName("RS-57: em Minhas oportunidades e na lista de inscritos, cidadeForaDaLista vale true no dado antigo e false na cidade com código (RF-12 / CA-7, RF-13 / CA-11)")
    void marca_deveTerOValorDeCadaOportunidade() throws Exception {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long organizacao = inserirOrganizacaoComCidade(responsavel, "Coletivo Travessia", "APROVADA", "Recife", "PE", 2611606);
        long antiga = inserirOportunidadeComCidade(organizacao, "Recif", "PE", null);
        // o título é único por organização: a primeira ganha outro antes de a segunda entrar
        jdbc.update("UPDATE oportunidade SET titulo = 'Plantão de documentação', chave_titulo = 'plantaodedocumentacao' WHERE id = ?", antiga);
        long comCodigo = inserirOportunidadeComCidade(organizacao, "Recife", "PE", 2611606);
        Cookie sessao = sessaoDe(responsavel);

        String minhas = mvc.perform(get("/api/organizacoes/minha/oportunidades").cookie(sessao))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        List<Boolean> daAntiga = JsonPath.read(minhas, "$.conteudo[?(@.id == " + antiga + ")].cidadeForaDaLista");
        List<Boolean> daComCodigo = JsonPath.read(minhas, "$.conteudo[?(@.id == " + comCodigo + ")].cidadeForaDaLista");
        assertThat(daAntiga).containsExactly(true);
        assertThat(daComCodigo).containsExactly(false);

        mvc.perform(get("/api/inscricoes").param("oportunidadeId", String.valueOf(antiga)).cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidadeForaDaLista").value(true));
        mvc.perform(get("/api/inscricoes").param("oportunidadeId", String.valueOf(comCodigo)).cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidadeForaDaLista").value(false));
        semCodigoDoIbge(minhas);
    }

    @Test
    @DisplayName("RS-48, RS-57: a lista do ADMIN e a consulta de análise trazem cidadeForaDaLista, calculada no servidor (RF-08 / CA-40)")
    void marca_deveSairNaListaENaAnaliseDoAdmin() throws Exception {
        long antiga = inserirOrganizacaoComCidade(inserirUsuario("joana@exemplo.com", "ORGANIZACAO"), "Associação Nova Aurora",
                "PENDENTE", "Recife 2", "PE", null);
        long cadastrada = idDaResposta(mvc.perform(pedidoDeCadastro(cadastroDaOrganizacao()))
                .andExpect(status().isCreated()).andReturn());
        Cookie admin = sessaoDoAdmin();

        String lista = mvc.perform(get("/api/organizacoes").cookie(admin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        List<Boolean> daAntiga = JsonPath.read(lista, "$.conteudo[?(@.id == " + antiga + ")].cidadeForaDaLista");
        List<Boolean> daCadastrada = JsonPath.read(lista, "$.conteudo[?(@.id == " + cadastrada + ")].cidadeForaDaLista");
        assertThat(daAntiga).containsExactly(true);
        assertThat(daCadastrada).containsExactly(false);
        String analiseDaAntiga = consultarAnalise(admin, antiga)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.organizacao.cidadeForaDaLista").value(true))
                .andReturn().getResponse().getContentAsString();
        String analiseDaCadastrada = consultarAnalise(admin, cadastrada)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.organizacao.cidadeForaDaLista").value(false))
                .andReturn().getResponse().getContentAsString();
        for (String corpo : List.of(lista, analiseDaAntiga, analiseDaCadastrada)) {
            semCodigoDoIbge(corpo);
        }

        // o aviso não impede a decisão, e a cópia do histórico guarda a cidade como estava
        aprovarComAVersaoDaAnalise(admin, antiga, OBSERVACAO);
        assertThat(ultimaDecisaoNoBanco(antiga)).containsEntry("cidade", "Recife 2");
        assertThat(organizacaoNoBanco(antiga)).containsEntry("cidade", "Recife 2").containsEntry("codigo_ibge", null);
    }
}
