package br.com.tsugira;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import com.jayway.jsonpath.JsonPath;

import br.com.tsugira.service.TokenService;

import tools.jackson.databind.json.JsonMapper;

/**
 * Base dos testes que exercitam a aplicação inteira pelo MockMvc, com a cadeia de segurança
 * ativa e o schema tsugira_test (06-rastreabilidade.md, "Como ler").
 */
@ExtendWith(VerificacaoDoBancoDeTeste.class)
@SpringBootTest
@AutoConfigureMockMvc
@Import(ConfiguracaoDeTeste.class)
public abstract class TesteDeIntegracao {

    public static final String ORIGEM_DO_FRONTEND = "http://localhost:5173";
    public static final String COOKIE_DE_SESSAO = "tsugira_sessao";
    /** RS-27: chave gerada a cada execução; nenhuma chave fixa no repositório. */
    public static final String CHAVE_JWT = textoAleatorio(48);

    /** As seis categorias inseridas pela migração V2 (RF-10 / CA-1). */
    protected static final List<String> CATEGORIAS_INICIAIS = List.of("Documentação e cidadania", "Orientação jurídica",
            "Qualificação profissional", "Inclusão digital", "Empreendedorismo", "Emprego e renda");

    /** A chave de cada categoria inicial, gravada pela V2_2 (RF-09 / CA-19). */
    protected static final Map<String, String> CHAVES_DAS_CATEGORIAS_INICIAIS = Map.of(
            "Documentação e cidadania", "documentacaoecidadania", "Orientação jurídica", "orientacaojuridica",
            "Qualificação profissional", "qualificacaoprofissional", "Inclusão digital", "inclusaodigital",
            "Empreendedorismo", "empreendedorismo", "Emprego e renda", "empregoerenda");

    protected static final JsonMapper JSON = JsonMapper.builder().build();

    /** RS-47: o serviço de senhas vazadas é sempre o simulado, num servidor local. */
    protected static final ServicoDeSenhasVazadasSimulado SENHAS_VAZADAS = ServicoDeSenhasVazadasSimulado.iniciar();

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected JdbcTemplate jdbc;

    @Autowired
    protected RelogioAjustavel relogio;

    /** RS-37, RS-42: o envio do link de redefinição, simulado; o teste lê o token do link. */
    @Autowired
    protected RemetenteSimulado remetente;

    @Autowired
    private TokenService servicoDeToken;

    @DynamicPropertySource
    static void ambienteDeTeste(DynamicPropertyRegistry registro) {
        registro.add("JWT_SECRET", () -> CHAVE_JWT);
        registro.add("FRONTEND_ORIGEM", () -> ORIGEM_DO_FRONTEND);
        // o .env pode ter outro ADMIN; nos testes ele é sempre este, apagado antes de cada teste
        registro.add("ADMIN_EMAIL", () -> "admin.base@exemplo.com");
        registro.add("ADMIN_SENHA", () -> "Adm1n#" + textoAleatorio(12));
        // IN-5 (RS-29): fora do perfil dev o backend não inicia sem CONTATO_EMAIL, e ela não pode ser o ADMIN_EMAIL
        registro.add("CONTATO_EMAIL", () -> "contato.base@exemplo.com");
        // RS-42: nenhum SMTP do .env nos testes
        registro.add("SMTP_HOST", () -> "");
        registro.add("DEMO_ATIVA", () -> "false");
        registro.add("tsugira.pwned-passwords.url", SENHAS_VAZADAS::url);
    }

    @BeforeEach
    void partirDeBancoLimpo() {
        SENHAS_VAZADAS.limpar();
        remetente.limpar();
        jdbc.update("DELETE FROM inscricao");
        jdbc.update("DELETE FROM decisao_oportunidade");
        jdbc.update("DELETE FROM oportunidade");
        jdbc.update("DELETE FROM decisao_conferencia");
        jdbc.update("DELETE FROM decisao_organizacao");
        jdbc.update("DELETE FROM organizacao");
        // o histórico das categorias aponta para o autor (fk_decisao_categoria_autor); só o teste o apaga (RS-49)
        jdbc.update("DELETE FROM decisao_categoria");
        // as seis categorias da V2 ficam, reconhecidas pela chave, com o nome de volta se um teste só mudou a
        // grafia (RF-09 / CA-19); as que os testes criaram saem (RF-10 / CA-1)
        jdbc.update("DELETE FROM categoria WHERE chave NOT IN (?, ?, ?, ?, ?, ?)",
                CHAVES_DAS_CATEGORIAS_INICIAIS.values().toArray());
        CHAVES_DAS_CATEGORIAS_INICIAIS.forEach((nome, chave) ->
                jdbc.update("UPDATE categoria SET nome = ? WHERE chave = ?", nome, chave));
        // fatia 6: o pedido de redefinição aponta para a conta (fk_redefinicao_senha_usuario); o histórico de usuários, não
        jdbc.update("DELETE FROM redefinicao_senha");
        jdbc.update("DELETE FROM decisao_usuario");
        jdbc.update("DELETE FROM usuario");
        // janelas e bloqueios do RS-04 de testes anteriores ficam vencidos
        relogio.avancar(Duration.ofHours(1));
    }

    /** Conta gravada direto no banco, com o hash de verdade da senha, para os testes que entram com ela. */
    protected long gravarUsuario(String nome, String email, String senha, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES (?, ?, ?, ?, ?, true, NOW())",
                nome, email, new BCryptPasswordEncoder(4).encode(senha), "ADMIN".equals(perfil) ? null : "1990-05-10", perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    /** usuarioId nulo é a organização cujo responsável excluiu a conta (ADR-014). */
    protected long gravarOrganizacao(Long usuarioId, String nome, String status, String cnpj) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, cnpj, status, criado_em) "
                + "VALUES (?, ?, 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, ?, ?, NOW())",
                usuarioId, nome, cnpj, status);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    /** Oportunidade disponível e aberta (prazo daqui a 30 dias), de uma categoria inicial. */
    protected long gravarOportunidade(long organizacaoId, String titulo, String categoria, String publicoPrioritario,
            String cidade) {
        java.time.LocalDate prazo = java.time.LocalDate.now(relogio).plusDays(30);
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "SELECT ?, id, ?, 'Aulas gratuitas para quem está começando, em grupos pequenos.', ?, 'PRESENCIAL', ?, 'PE', "
                + "'Rua da Aurora, 100', ?, 30, NULL, false, ?, NOW(), ? FROM categoria WHERE nome = ?",
                organizacaoId, titulo, publicoPrioritario, cidade, prazo, prazo.plusDays(5).atTime(14, 0),
                titulo.toLowerCase().replaceAll("[^a-z]", ""), categoria);
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    /** Sessão emitida pelo TokenService, sem passar pelo login. */
    protected Cookie sessaoPorToken(long usuarioId) {
        return new Cookie(COOKIE_DE_SESSAO, servicoDeToken.emitirCookie(usuarioId).getValue());
    }

    /** Par cookie XSRF-TOKEN e cabeçalho X-XSRF-TOKEN, como o apiClient envia (RS-08). */
    protected static RequestPostProcessor comTokenCsrf() {
        return requisicao -> {
            String token = UUID.randomUUID().toString();
            List<Cookie> cookies = new ArrayList<>();
            if (requisicao.getCookies() != null) {
                cookies.addAll(Arrays.asList(requisicao.getCookies()));
            }
            cookies.add(new Cookie("XSRF-TOKEN", token));
            requisicao.setCookies(cookies.toArray(Cookie[]::new));
            requisicao.addHeader("X-XSRF-TOKEN", token);
            return requisicao;
        };
    }

    protected static Map<String, Object> corpoDeCadastro(String nome, String email, String senha, String dataNascimento) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("nome", nome);
        corpo.put("email", email);
        corpo.put("senha", senha);
        corpo.put("dataNascimento", dataNascimento);
        corpo.put("aceitePrivacidade", true);
        return corpo;
    }

    protected static String json(Object corpo) {
        return JSON.writeValueAsString(corpo);
    }

    protected MvcResult postarCadastro(Map<String, Object> corpo) throws Exception {
        return mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo))).andReturn();
    }

    /** Cadastra um cidadão pela API e devolve o id. */
    protected long cadastrar(String nome, String email, String senha) throws Exception {
        MvcResult resultado = mvc.perform(post("/api/usuarios").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro(nome, email, senha, "1990-05-10"))))
                .andExpect(status().isCreated()).andReturn();
        return ((Number) JsonPath.read(resultado.getResponse().getContentAsString(), "$.id")).longValue();
    }

    protected MvcResult postarLogin(String email, String senha) throws Exception {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("email", email);
        corpo.put("senha", senha);
        return mvc.perform(post("/api/auth/login").with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON).content(json(corpo))).andReturn();
    }

    /** Entra pela API e devolve o cookie de sessão. */
    protected Cookie entrar(String email, String senha) throws Exception {
        MvcResult resultado = postarLogin(email, senha);
        if (resultado.getResponse().getStatus() != 200) {
            throw new AssertionError("o login deveria responder 200, respondeu " + resultado.getResponse().getStatus());
        }
        String valor = valorDoCookie(setCookie(resultado, COOKIE_DE_SESSAO));
        return new Cookie(COOKIE_DE_SESSAO, valor);
    }

    /** O cabeçalho Set-Cookie do cookie com esse nome, ou null. */
    protected static String setCookie(MvcResult resultado, String nome) {
        return resultado.getResponse().getHeaders(HttpHeaders.SET_COOKIE).stream()
                .filter(cabecalho -> cabecalho.startsWith(nome + "="))
                .findFirst().orElse(null);
    }

    protected static String valorDoCookie(String setCookie) {
        String par = setCookie.split(";", 2)[0];
        return par.substring(par.indexOf('=') + 1);
    }

    protected long contarUsuarios() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM usuario", Long.class);
    }

    public static String textoAleatorio(int bytes) {
        byte[] aleatorio = new byte[bytes];
        new SecureRandom().nextBytes(aleatorio);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(aleatorio);
    }

    protected static byte[] chaveJwtEmBytes() {
        return CHAVE_JWT.getBytes(StandardCharsets.UTF_8);
    }
}
