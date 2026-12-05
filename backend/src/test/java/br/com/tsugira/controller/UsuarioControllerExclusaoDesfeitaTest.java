package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.mockingDetails;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.stubbing.Answer;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.util.AopTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.repository.OportunidadeRepository;

/**
 * UC-08 com o repositório de oportunidades espionado, o que valeria para todos os testes da classe: a
 * falha de versão na segunda oportunidade desfaz a exclusão inteira, inclusive o que a primeira já
 * tinha gravado e o registro REMOVIDA dela (RS-32, RS-50; RF-27 / CA-11). Contexto próprio.
 */
class UsuarioControllerExclusaoDesfeitaTest extends TesteDeIntegracao {

    private static final String SENHA = "Tsugira#2026a";

    @MockitoSpyBean
    private OportunidadeRepository oportunidadeRepository;

    @Test
    @DisplayName("RS-32, RF-27 / CA-11: a falha de versão na 2ª oportunidade desfaz tudo: a conta, o responsável, a 1ª oportunidade e nenhum registro REMOVIDA")
    void falhaDeVersaoNaSegundaOportunidade_deveDesfazerAExclusaoInteira() throws Exception {
        long responsavel = gravarUsuario("Joana Lima", "joana@exemplo.com", SENHA, "ORGANIZACAO");
        long organizacao = gravarOrganizacao(responsavel, "Coletivo Travessia", "APROVADA", null);
        gravarOportunidade(organizacao, "Curso de informática básica", "Inclusão digital", "MULHERES", "Recife");
        gravarOportunidade(organizacao, "Oficina de currículo", "Inclusão digital", "MULHERES", "Recife");
        OportunidadeRepository espiao = AopTestUtils.getUltimateTargetObject(oportunidadeRepository);
        // o espião de um repositório (proxy JDK) repassa ao bean de verdade pela resposta padrão; a primeira
        // gravação vai ao banco por ela, e a segunda falha como falharia com a versão mudada por outra gravação
        Answer<?> repositorioDeVerdade = mockingDetails(espiao).getMockCreationSettings().getDefaultAnswer();
        AtomicInteger gravacoes = new AtomicInteger();
        doAnswer(invocacao -> {
            if (gravacoes.incrementAndGet() == 1) {
                return repositorioDeVerdade.answer(invocacao);
            }
            throw new OptimisticLockingFailureException("falha simulada de versão");
        }).when(espiao).saveAndFlush(any(Oportunidade.class));

        mvc.perform(post("/api/usuarios/eu/exclusao").cookie(entrar("joana@exemplo.com", SENHA)).with(comTokenCsrf())
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("senhaAtual", SENHA))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Os dados da oportunidade mudaram. Confira de novo."));

        // a primeira chegou ao banco antes da falha da segunda
        verify(espiao, times(2)).saveAndFlush(any(Oportunidade.class));

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE id = ?", Long.class, responsavel)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT usuario_id FROM organizacao WHERE id = ?", Long.class, organizacao))
                .isEqualTo(responsavel);
        assertThat(jdbc.queryForObject("SELECT conta_excluida_em FROM organizacao WHERE id = ?", Object.class, organizacao))
                .isNull();
        // a 1ª oportunidade, já gravada como removida antes da falha, volta a não removida, com a versão de antes
        assertThat(jdbc.queryForList("SELECT removida FROM oportunidade", Boolean.class)).hasSize(2).containsOnly(false);
        assertThat(jdbc.queryForList("SELECT versao FROM oportunidade", Long.class)).containsOnly(0L);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM decisao_oportunidade WHERE acao = 'REMOVIDA'", Long.class)).isZero();
    }
}
