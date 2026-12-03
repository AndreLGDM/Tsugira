package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.DecisaoCategoria;
import br.com.tsugira.repository.DecisaoCategoriaRepository;
import br.com.tsugira.service.TokenService;

/**
 * RF-09 / CA-12 e RS-49: a mudança na categoria e o registro do histórico são gravados juntos ou
 * nenhum dos dois. Classe própria porque o repositório do histórico é trocado por um dublê que
 * falha, e isso valeria para todos os testes da classe.
 */
class CategoriaControllerFalhaNoRegistroTest extends TesteDeIntegracao {

    private static final String[] DETALHES_INTERNOS = {"trace", "exception", "java.", "org.", "SQL", "decisao_categoria",
            "DecisaoCategoria"};

    // só para forçar a falha na gravação do registro (RF-09 / CA-12)
    @MockitoBean
    private DecisaoCategoriaRepository decisaoCategoriaRepository;

    @Autowired
    private TokenService tokenService;

    private Cookie sessaoDoAdmin() {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Carla Mendes', 'carla.admin@exemplo.com', ?, NULL, 'ADMIN', true, NOW())", "x".repeat(60));
        long id = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'carla.admin@exemplo.com'", Long.class);
        return new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(id).getValue());
    }

    private long inserirCategoria(String nome, String chave) {
        jdbc.update("INSERT INTO categoria (nome, chave) VALUES (?, ?)", nome, chave);
        return jdbc.queryForObject("SELECT MAX(id) FROM categoria", Long.class);
    }

    private String nomeNoBanco(long id) {
        return jdbc.queryForList("SELECT nome FROM categoria WHERE id = ?", String.class, id).stream().findFirst().orElse(null);
    }

    private void deve500SemDetalheInterno(MockHttpServletRequestBuilder pedido) throws Exception {
        String corpo = mvc.perform(pedido.with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
    }

    @Test
    @DisplayName("RS-49: se o registro não é gravado, a categoria não muda (RF-09 / CA-12, RS-23)")
    void falhaNoRegistro_deveResponder500EDeixarACategoriaComoEstava() throws Exception {
        when(decisaoCategoriaRepository.save(any(DecisaoCategoria.class)))
                .thenThrow(new DataAccessResourceFailureException("falha simulada: SQL insert into decisao_categoria"));
        Cookie sessao = sessaoDoAdmin();
        long emprego = inserirCategoria("Renda e ocupação", "rendaeocupacao");
        long semUso = inserirCategoria("Finanças pessoais", "financaspessoais");
        long categorias = jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class);

        deve500SemDetalheInterno(post("/api/categorias").cookie(sessao)
                .content(json(Map.of("nome", "Educação financeira"))));
        deve500SemDetalheInterno(put("/api/categorias/{id}", emprego).cookie(sessao)
                .content(json(Map.of("nome", "Trabalho e renda", "motivo", "Nome mais claro para quem procura."))));
        deve500SemDetalheInterno(post("/api/categorias/{id}/remocao", semUso).cookie(sessao)
                .content(json(Map.of("motivo", "Tema já coberto por Empreendedorismo."))));

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class)).isEqualTo(categorias);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM categoria WHERE nome = 'Educação financeira'", Long.class)).isZero();
        assertThat(nomeNoBanco(emprego)).isEqualTo("Renda e ocupação");
        assertThat(nomeNoBanco(semUso)).isEqualTo("Finanças pessoais");
    }
}
