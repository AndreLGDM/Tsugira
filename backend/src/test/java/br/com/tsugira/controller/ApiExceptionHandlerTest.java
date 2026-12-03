package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.MediaType;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.service.OrganizacaoService;
import br.com.tsugira.service.TokenService;
import br.com.tsugira.service.UsuarioDetailsService;
import br.com.tsugira.service.UsuarioService;

class ApiExceptionHandlerTest extends TesteDeIntegracao {

    private static final String[] DETALHES_INTERNOS = {"trace", "exception", "java.", "org.", "tools.jackson", "SQL", "usuario."};

    // só para provocar um erro inesperado no meio da requisição
    @MockitoBean
    private UsuarioService usuarioService;

    // só para simular o banco fora do ar na conferência da senha do login
    @MockitoBean
    private UsuarioDetailsService usuarioDetailsService;

    // só para simular a falha de versão na gravação da aprovação e da edição do perfil (UC-26, UC-14, RS-15)
    @MockitoBean
    private OrganizacaoService organizacaoService;

    @Autowired
    private TokenService tokenService;

    @Test
    @DisplayName("RS-23: erro inesperado responde 500 sem detalhe interno")
    void erroInesperado_deveResponder500SemDetalheInterno() throws Exception {
        when(usuarioService.cadastrarCidadao(any())).thenThrow(new IllegalStateException(
                "SQL [insert into usuario.email] falhou em org.hibernate.engine java.sql.SQLException"));

        String corpo = mvc.perform(post("/api/usuarios").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "1990-05-10"))))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Ocorreu um erro inesperado. Tente de novo mais tarde."))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
    }

    @Test
    @DisplayName("RS-23: corpo malformado responde 400 no formato padrão, sem campos e sem detalhe interno")
    void corpoMalformado_deveResponder400NoFormatoPadrao() throws Exception {
        String corpo = mvc.perform(post("/api/usuarios").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\": \"Maria\", \"email\": "))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos").doesNotExist())
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
    }

    @Test
    @DisplayName("RS-23: rota inexistente e método não aceito, com sessão, saem no formato padrão")
    void rotaInexistenteEMetodoNaoAceito_devemSairEmProblemJson() throws Exception {
        // o cadastro está simulado nesta classe: a conta entra direto no banco e a sessão vem do TokenService
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Maria Souza', 'maria@exemplo.com', ?, '1990-05-10', 'CIDADAO', true, NOW())", "x".repeat(60));
        long id = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'maria@exemplo.com'", Long.class);
        Cookie sessao = new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(id).getValue());

        String corpo404 = mvc.perform(get("/api/rota-que-nao-existe").cookie(sessao))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn().getResponse().getContentAsString();
        String corpo405 = mvc.perform(delete("/api/auth/login").cookie(sessao).with(comTokenCsrf()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo404).doesNotContain(DETALHES_INTERNOS);
        assertThat(corpo405).doesNotContain(DETALHES_INTERNOS);
    }

    @Test
    @DisplayName("RS-04, RS-23: banco fora do ar na conferência do login responde 500 sem detalhe interno, sem contar falha nem bloquear")
    void login_deveResponder500SemContarFalha_quandoBancoFalhaNaConferencia() throws Exception {
        when(usuarioDetailsService.loadUserByUsername(any())).thenThrow(new DataAccessResourceFailureException(
                "Communications link failure: SQL [select from usuario] org.hibernate java.sql.SQLException"));

        // seis vezes: se a falha fosse contada, as cinco primeiras dariam 401 e a sexta 429 (UC-03, ADR-027)
        for (int tentativa = 1; tentativa <= 6; tentativa++) {
            String corpo = mvc.perform(post("/api/auth/login").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\": \"maria@exemplo.com\", \"senha\": \"Tsugira#2026a\"}"))
                    .andExpect(status().isInternalServerError())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.detail").value("Ocorreu um erro inesperado. Tente de novo mais tarde."))
                    .andReturn().getResponse().getContentAsString();

            assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
        }
    }

    @Test
    @DisplayName("RF-08 / CA-23, RS-15, RS-23: a falha de versão na gravação responde 409, não 500")
    void falhaDeVersao_deveResponder409SemDetalheInterno() throws Exception {
        // a classe que o Spring lança na trava otimista do JPA é subclasse desta (Context7, spring-orm)
        when(organizacaoService.aprovar(any(), any(), any()))
                .thenThrow(new ObjectOptimisticLockingFailureException(Organizacao.class, 30L));
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Carla Mendes', 'carla.admin@exemplo.com', ?, NULL, 'ADMIN', true, NOW())", "x".repeat(60));
        long admin = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'carla.admin@exemplo.com'", Long.class);
        Cookie sessao = new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(admin).getValue());

        String corpo = mvc.perform(post("/api/organizacoes/{id}/aprovacao", 30L).cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"conferencias\": [\"CONTATO\"], \"observacao\": \"Telefone e e-mail conferidos.\", \"versao\": 0}"))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Os dados da organização mudaram. Confira de novo."))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
        assertThat(corpo).doesNotContain("Organizacao", "br.com", "optimistic", "identifier");
    }

    @Test
    @DisplayName("RS-15, RS-23: a falha de versão na gravação responde 409, não 500")
    void falhaDeVersaoNaEdicaoDoPerfil_deveResponder409SemDetalheInterno() throws Exception {
        when(organizacaoService.atualizarMinha(any(), any()))
                .thenThrow(new ObjectOptimisticLockingFailureException(Organizacao.class, 30L));
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Maria Souza', 'maria@exemplo.com', ?, '1990-05-10', 'ORGANIZACAO', true, NOW())", "x".repeat(60));
        long responsavel = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'maria@exemplo.com'", Long.class);
        Cookie sessao = new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(responsavel).getValue());

        String corpo = mvc.perform(put("/api/organizacoes/minha").cookie(sessao).with(comTokenCsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\": \"Coletivo Travessia\", \"descricao\": \"Oficinas gratuitas de inclusão digital para adultos.\", "
                        + "\"cidade\": \"Recife\", \"uf\": \"PE\", \"link\": \"https://exemplo.org\"}"))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Os dados da organização mudaram. Confira de novo."))
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
        assertThat(corpo).doesNotContain("Organizacao", "br.com", "optimistic", "identifier");
    }

}
