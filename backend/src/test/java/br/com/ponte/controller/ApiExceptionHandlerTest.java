package br.com.ponte.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import br.com.ponte.TesteDeIntegracao;
import br.com.ponte.service.TokenService;
import br.com.ponte.service.UsuarioService;

class ApiExceptionHandlerTest extends TesteDeIntegracao {

    private static final String[] DETALHES_INTERNOS = {"trace", "exception", "java.", "org.", "tools.jackson", "SQL", "usuario."};

    // só para provocar um erro inesperado no meio da requisição
    @MockitoBean
    private UsuarioService usuarioService;

    @Autowired
    private TokenService tokenService;

    @Test
    @DisplayName("RS-23: erro inesperado responde 500 sem detalhe interno")
    void erroInesperado_deveResponder500SemDetalheInterno() throws Exception {
        when(usuarioService.cadastrarCidadao(any())).thenThrow(new IllegalStateException(
                "SQL [insert into usuario.email] falhou em org.hibernate.engine java.sql.SQLException"));

        String corpo = mvc.perform(post("/api/usuarios").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json(corpoDeCadastro("Maria Souza", "maria@exemplo.com", "Ponte#2026a", "1990-05-10"))))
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

}
