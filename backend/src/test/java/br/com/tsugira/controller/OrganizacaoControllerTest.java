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

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.service.TokenService;

/**
 * Endpoints 10, 11, 12, 14, 15 e 16 de 05-arquitetura.md (fatia 2), pela aplicação inteira, com a
 * cadeia de segurança ativa e o schema tsugira_test (UC-02, UC-13, UC-14, UC-25, UC-26, UC-27).
 */
@ExtendWith(OutputCaptureExtension.class)
class OrganizacaoControllerTest extends TesteDeIntegracao {

    private static final String SENHA = "Tsugira#2026a";
    private static final String DESCRICAO = "Oficinas gratuitas de leitura e escrita.";
    private static final String DESCRICAO_ANTIGA = "Descrição antiga da organização, com texto suficiente.";
    private static final String LINK_ANTIGO = "https://antigo.exemplo.org";
    private static final String MOTIVO = "Atuação fora do escopo da plataforma.";
    private static final String MENSAGEM_IDADE = "É preciso ter 18 anos ou mais para se cadastrar.";
    private static final String MENSAGEM_ACEITE = "Para criar a conta, marque que você leu o aviso de privacidade.";
    private static final String MENSAGEM_COMPOSICAO = "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.";
    private static final String MENSAGEM_NOME_BLOQUEADO = "O nome não pode ser alterado depois da aprovação.";
    private static final String MENSAGEM_SEM_MOTIVO = "Informe o motivo da rejeição.";
    private static final String MENSAGEM_LINK_HTTP = "Endereços com http:// não são aceitos. Use um que comece com https://.";
    private static final String MENSAGEM_LINK_INVALIDO = "Digite um endereço válido, como https://exemplo.org.";
    private static final long ID_INEXISTENTE = 999_999_999L;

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
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Pessoa Fictícia', ?, ?, ?, ?, true, NOW())",
                email, "x".repeat(60), "ADMIN".equals(perfil) ? null : "1990-05-10", perfil);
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
    @DisplayName("RF-08 / CA-2, RS-15, RS-12: aprovar responde 200 com APROVADA e grava no histórico a decisão, a data do servidor e o ADMIN da sessão")
    void aprovar_deveResponder200ERegistrarDecisao_quandoPendente() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        long admin = inserirUsuario("ana.admin@exemplo.com", "ADMIN");

        mvc.perform(post("/api/organizacoes/{id}/aprovacao", id).cookie(sessaoDe(admin)).with(comTokenCsrf()))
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
    }

    @Test
    @DisplayName("RS-15: aprovar uma organização REJEITADA apaga o motivo; aprovar de novo responde 200 e acrescenta outro registro")
    void aprovar_deveApagarMotivoEAcrescentarRegistro_aCadaDecisao() throws Exception {
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "REJEITADA", MOTIVO);
        Cookie admin = sessaoDoAdmin();

        mvc.perform(post("/api/organizacoes/{id}/aprovacao", id).cookie(admin).with(comTokenCsrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motivoRejeicao").doesNotExist());
        mvc.perform(post("/api/organizacoes/{id}/aprovacao", id).cookie(admin).with(comTokenCsrf()))
                .andExpect(status().isOk());

        assertThat(organizacaoNoBanco(id).get("motivo_rejeicao")).isNull();
        assertThat(historico(id)).extracting(Decisao::decisao).containsExactly("APROVADA", "APROVADA");
    }

    @Test
    @DisplayName("RF-08 / CA-7: aprovar organização que não existe responde 404 e nada é gravado")
    void aprovar_deveResponder404_quandoOrganizacaoNaoExiste() throws Exception {
        mvc.perform(post("/api/organizacoes/{id}/aprovacao", ID_INEXISTENTE).cookie(sessaoDoAdmin()).with(comTokenCsrf()))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        assertThat(contarDecisoes()).isZero();
    }

    @Test
    @DisplayName("RF-08 / CA-7, RF-27 / CA-6: aprovar organização cujo responsável excluiu a conta responde 404 e nada muda")
    void aprovar_deveResponder404_quandoResponsavelExcluiuAConta() throws Exception {
        long id = inserirOrganizacao(null, "Grupo Sem Responsável", "PENDENTE", null);

        mvc.perform(post("/api/organizacoes/{id}/aprovacao", id).cookie(sessaoDoAdmin()).with(comTokenCsrf()))
                .andExpect(status().isNotFound());

        assertThat(organizacaoNoBanco(id).get("status")).isEqualTo("PENDENTE");
        assertThat(contarDecisoes()).isZero();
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
        long id = inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO"), "Coletivo Travessia", "PENDENTE", null);
        long admin = inserirUsuario("ana.admin@exemplo.com", "ADMIN");
        Cookie sessao = sessaoDe(admin);

        LocalDateTime primeira = LocalDateTime.now(relogio);
        mvc.perform(post("/api/organizacoes/{id}/aprovacao", id).cookie(sessao).with(comTokenCsrf())).andExpect(status().isOk());
        relogio.avancar(Duration.ofMinutes(1));
        LocalDateTime segunda = LocalDateTime.now(relogio);
        mvc.perform(rejeitar(sessao, id, motivo(MOTIVO))).andExpect(status().isOk());
        List<Decisao> antesDaTerceira = historico(id);
        relogio.avancar(Duration.ofMinutes(1));
        LocalDateTime terceira = LocalDateTime.now(relogio);
        mvc.perform(post("/api/organizacoes/{id}/aprovacao", id).cookie(sessao).with(comTokenCsrf())).andExpect(status().isOk());

        List<Decisao> historico = historico(id);
        assertThat(historico).extracting(Decisao::decisao).containsExactly("APROVADA", "REJEITADA", "APROVADA");
        assertThat(historico).extracting(Decisao::motivo).containsExactly(null, MOTIVO, null);
        assertThat(historico).extracting(Decisao::autorId).containsOnly(admin);
        assertThat(historico.get(0).decididoEm()).isCloseTo(primeira, within(1, ChronoUnit.SECONDS));
        assertThat(historico.get(1).decididoEm()).isCloseTo(segunda, within(1, ChronoUnit.SECONDS));
        assertThat(historico.get(2).decididoEm()).isCloseTo(terceira, within(1, ChronoUnit.SECONDS));
        assertThat(historico.subList(0, 2)).isEqualTo(antesDaTerceira);
    }

    // ---------- segurança comum aos endpoints protegidos ----------

    /** Verbo, caminho e se a operação recebe corpo, dos endpoints 11, 12, 14, 15 e 16. */
    private MockHttpServletRequestBuilder requisicao(String operacao, long organizacaoId) {
        String[] partes = operacao.split(" ", 2);
        MockHttpServletRequestBuilder builder = request(HttpMethod.valueOf(partes[0]),
                partes[1].replace("{id}", String.valueOf(organizacaoId)));
        if (operacao.startsWith("PUT")) {
            builder.contentType(MediaType.APPLICATION_JSON).content(json(dadosDaOrganizacao("Associação Nova Aurora")));
        } else if (operacao.endsWith("rejeicao")) {
            builder.contentType(MediaType.APPLICATION_JSON).content(json(motivo(MOTIVO)));
        }
        return builder;
    }

    static Stream<String> operacoesProtegidas() {
        return Stream.of(
                "GET /api/organizacoes/minha",
                "PUT /api/organizacoes/minha",
                "GET /api/organizacoes",
                "POST /api/organizacoes/{id}/aprovacao",
                "POST /api/organizacoes/{id}/rejeicao");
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
                Arguments.of("POST /api/organizacoes/{id}/rejeicao", "ORGANIZACAO"));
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
}
