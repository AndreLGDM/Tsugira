package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.DecisaoOportunidade;
import br.com.tsugira.repository.CategoriaRepository;
import br.com.tsugira.repository.DecisaoOportunidadeRepository;
import br.com.tsugira.service.TokenService;

/**
 * Falhas que só aparecem na gravação: o registro da remoção que não é gravado (RS-50) e a categoria
 * removida entre a conferência e o INSERT (RF-11 / CA-14). Classe própria porque os repositórios são
 * trocados por dublês, e isso valeria para todos os testes da classe.
 */
class OportunidadeControllerFalhaNoRegistroTest extends TesteDeIntegracao {

    private static final long CATEGORIA_QUE_SUMIU = 999_999_999L;
    private static final String[] DETALHES_INTERNOS = {"trace", "exception", "java.", "org.", "SQL", "decisao_oportunidade",
            "DecisaoOportunidade", "fk_oportunidade_categoria", "foreign key"};

    // só para forçar a falha na gravação do registro (RS-50)
    @MockitoBean
    private DecisaoOportunidadeRepository decisaoOportunidadeRepository;

    // só para simular a categoria removida depois da conferência (RF-11 / CA-14)
    @MockitoBean
    private CategoriaRepository categoriaRepository;

    @Autowired
    private TokenService tokenService;

    private long inserirDona() {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Maria Souza', 'maria@exemplo.com', ?, '1990-05-10', 'ORGANIZACAO', true, NOW())", "x".repeat(60));
        long usuario = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'maria@exemplo.com'", Long.class);
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, 'Coletivo Travessia', 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, 'APROVADA', "
                + "NULL, NOW())", usuario);
        return usuario;
    }

    private Cookie sessaoDe(long usuarioId) {
        return new Cookie(COOKIE_DE_SESSAO, tokenService.emitirCookie(usuarioId).getValue());
    }

    private long inserirOportunidade(long usuarioId) {
        LocalDate prazo = LocalDate.now(relogio).plusDays(30);
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "SELECT o.id, (SELECT MIN(id) FROM categoria), 'Oficina de currículo', "
                + "'Oficina gratuita para montar o primeiro currículo.', 'MULHERES', 'PRESENCIAL', 'Recife', 'PE', "
                + "'Rua da Aurora, 100', ?, 20, NULL, false, ?, NOW(), 'oficinadecurriculo' FROM organizacao o WHERE o.usuario_id = ?",
                prazo, prazo.plusDays(5).atTime(14, 0), usuarioId);
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    private String corpo(Object resultado) throws Exception {
        return ((org.springframework.test.web.servlet.MvcResult) resultado).getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    @Test
    @DisplayName("RS-50: se o registro não é gravado, a oportunidade não é removida (RF-14 / CA-6, RS-23)")
    void falhaNoRegistro_deveResponder500EDeixarAOportunidadeDisponivel() throws Exception {
        when(decisaoOportunidadeRepository.save(any(DecisaoOportunidade.class)))
                .thenThrow(new DataAccessResourceFailureException("falha simulada: SQL insert into decisao_oportunidade"));
        long dona = inserirDona();
        long id = inserirOportunidade(dona);

        Object resultado = mvc.perform(post("/api/oportunidades/{id}/remocao", id).cookie(sessaoDe(dona)).with(comTokenCsrf()))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn();

        assertThat(corpo(resultado)).doesNotContain(DETALHES_INTERNOS);
        assertThat(jdbc.queryForObject("SELECT removida FROM oportunidade WHERE id = ?", Boolean.class, id)).isFalse();
        mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RS-50: se o registro não é gravado, a oportunidade não é removida, também pelo ADMIN (RF-18 / CA-5, RS-23)")
    void falhaNoRegistro_deveResponder500EDeixarAOportunidadeDisponivel_quandoQuemRemoveEOAdmin() throws Exception {
        when(decisaoOportunidadeRepository.save(any(DecisaoOportunidade.class)))
                .thenThrow(new DataAccessResourceFailureException("falha simulada: SQL insert into decisao_oportunidade"));
        long id = inserirOportunidade(inserirDona());
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Carla Mendes', 'carla.admin@exemplo.com', ?, NULL, 'ADMIN', true, NOW())", "x".repeat(60));
        long admin = jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'carla.admin@exemplo.com'", Long.class);

        Object resultado = mvc.perform(post("/api/oportunidades/{id}/remocao", id).cookie(sessaoDe(admin)).with(comTokenCsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("motivo", "Oferece atendimento de saúde, o que o edital não permite"))))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn();

        assertThat(corpo(resultado)).doesNotContain(DETALHES_INTERNOS);
        assertThat(jdbc.queryForObject("SELECT removida FROM oportunidade WHERE id = ?", Boolean.class, id)).isFalse();
        mvc.perform(get("/api/oportunidades/{id}", id)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("RS-23: a categoria removida durante a publicação responde 400 em campos.categoriaId, não 500, e nada é criado (RF-11 / CA-14)")
    void categoriaRemovidaNaGravacao_deveResponder400EmCategoriaId() throws Exception {
        // a conferência ainda encontra a categoria, mas ela já não está no banco quando o INSERT chega
        Categoria sumiu = new Categoria();
        ReflectionTestUtils.setField(sumiu, "id", CATEGORIA_QUE_SUMIU);
        ReflectionTestUtils.setField(sumiu, "nome", "Educação financeira");
        ReflectionTestUtils.setField(sumiu, "chave", "educacaofinanceira");
        when(categoriaRepository.findById(CATEGORIA_QUE_SUMIU)).thenReturn(Optional.of(sumiu));
        long dona = inserirDona();
        LocalDate hoje = LocalDate.now(relogio);
        Map<String, Object> pedido = new LinkedHashMap<>();
        pedido.put("titulo", "Curso gratuito de informática básica");
        pedido.put("descricao", "Aulas gratuitas de computador para quem nunca usou um, em grupos pequenos.");
        pedido.put("categoriaId", CATEGORIA_QUE_SUMIU);
        pedido.put("publicoPrioritario", "GERAL");
        pedido.put("modalidade", "ONLINE");
        pedido.put("cidade", "Recife");
        pedido.put("uf", "PE");
        pedido.put("inicio", hoje.plusDays(35).atTime(14, 0) + ":00");
        pedido.put("prazo", hoje.plusDays(30).toString());
        pedido.put("vagas", 30);

        Object resultado = mvc.perform(post("/api/oportunidades").cookie(sessaoDe(dona)).with(comTokenCsrf())
                        .contentType(MediaType.APPLICATION_JSON).content(json(pedido)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.campos.categoriaId").value("A categoria escolhida foi removida. Escolha outra."))
                .andReturn();

        assertThat(corpo(resultado)).doesNotContain(DETALHES_INTERNOS);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM oportunidade", Long.class)).isZero();
    }
}
