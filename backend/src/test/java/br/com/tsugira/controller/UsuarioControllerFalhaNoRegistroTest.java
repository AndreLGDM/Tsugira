package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.DecisaoOportunidade;
import br.com.tsugira.model.DecisaoUsuario;
import br.com.tsugira.repository.DecisaoOportunidadeRepository;
import br.com.tsugira.repository.DecisaoUsuarioRepository;

/**
 * UC-32 e UC-08 com um repositório de histórico trocado por dublê, o que valeria para todos os testes
 * da classe: a mudança e o registro são gravados juntos ou nenhum dos dois (RS-51, RS-23), e a
 * exclusão da organização é desfeita inteira quando uma oportunidade muda no meio (RF-27 / CA-11, RS-50).
 */
class UsuarioControllerFalhaNoRegistroTest extends TesteDeIntegracao {

    private static final String SENHA = "Tsugira#2026a";
    private static final String[] DETALHES_INTERNOS = {"trace", "exception", "java.", "org.", "SQL", "decisao_usuario",
            "DecisaoUsuario"};

    // só para forçar a falha na gravação do registro de desativação (RS-51)
    @MockitoBean
    private DecisaoUsuarioRepository decisaoUsuarioRepository;

    // só para simular a outra gravação entre a remoção de uma oportunidade e a da seguinte (RF-27 / CA-11)
    @MockitoBean
    private DecisaoOportunidadeRepository decisaoOportunidadeRepository;

    @Test
    @DisplayName("RS-51, RS-23: se o registro não é gravado, a situação não muda")
    void falhaNoRegistro_deveResponder500EDeixarASituacaoComoEstava() throws Exception {
        when(decisaoUsuarioRepository.save(any(DecisaoUsuario.class)))
                .thenThrow(new DataAccessResourceFailureException("falha simulada: SQL insert into decisao_usuario"));
        long maria = gravarUsuario("Maria Souza", "maria@exemplo.com", SENHA, "CIDADAO");
        long admin = gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", SENHA, "ADMIN");

        String corpo = mvc.perform(put("/api/usuarios/{id}/situacao", maria).cookie(sessaoPorToken(admin)).with(comTokenCsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("ativo", false, "motivo", "Conta usada para divulgar golpe de emprego."))))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(corpo).doesNotContain(DETALHES_INTERNOS);
        assertThat(jdbc.queryForObject("SELECT ativo FROM usuario WHERE id = ?", Boolean.class, maria)).isTrue();
    }

    @Test
    @DisplayName("RF-27 / CA-11: oportunidade alterada no meio responde 409 e nada é excluído")
    void oportunidadeAlteradaNoMeio_deveResponder409ENadaExcluir() throws Exception {
        long responsavel = gravarUsuario("Joana Lima", "joana@exemplo.com", SENHA, "ORGANIZACAO");
        long organizacao = gravarOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);
        gravarOportunidade(organizacao, "Curso de informática básica", "Inclusão digital", "MULHERES", "Recife");
        long segunda = gravarOportunidade(organizacao, "Oficina de currículo", "Inclusão digital", "MULHERES", "Recife");
        AtomicBoolean primeiroRegistro = new AtomicBoolean(true);
        // depois de gravar a primeira oportunidade, outra gravação (uma edição) muda a versão da segunda
        when(decisaoOportunidadeRepository.save(any(DecisaoOportunidade.class))).thenAnswer(invocacao -> {
            if (primeiroRegistro.getAndSet(false)) {
                jdbc.update("UPDATE oportunidade SET versao = versao + 1 WHERE id = ?", segunda);
            }
            return invocacao.getArgument(0);
        });
        Cookie sessao = entrar("joana@exemplo.com", SENHA);

        mvc.perform(post("/api/usuarios/eu/exclusao").cookie(sessao).with(comTokenCsrf())
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("senhaAtual", SENHA))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Os dados da oportunidade mudaram. Confira de novo."));

        // a transação inteira é desfeita: nenhuma oportunidade removida, a organização com a responsável, a conta existe
        assertThat(jdbc.queryForList("SELECT removida FROM oportunidade", Boolean.class)).containsOnly(false);
        assertThat(jdbc.queryForObject("SELECT usuario_id FROM organizacao WHERE id = ?", Long.class, organizacao))
                .isEqualTo(responsavel);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE id = ?", Long.class, responsavel)).isEqualTo(1);
    }
}
