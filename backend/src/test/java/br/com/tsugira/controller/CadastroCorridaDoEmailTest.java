package br.com.tsugira.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.doReturn;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.LinkedHashMap;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.util.AopTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.repository.UsuarioRepository;

/**
 * POST /api/usuarios e POST /api/organizacoes quando o cadastro perde a corrida pela chave única do e-mail
 * (RS-33, publicação de teste): a consulta de e-mail repetido é forçada a responder "não existe" para um e-mail
 * já gravado, e a recusa vem do banco. O repositório espionado valeria para todos os testes da classe, por isso o
 * contexto é próprio, como em UsuarioControllerExclusaoDesfeitaTest.
 */
@ExtendWith(OutputCaptureExtension.class)
class CadastroCorridaDoEmailTest extends TesteDeIntegracao {

    private static final String SENHA = "Tsugira#2026a";
    private static final String EMAIL = "corrida.cadastro@exemplo.com";

    @MockitoSpyBean
    private UsuarioRepository usuarioRepository;

    private void perderACorrida() {
        gravarUsuario("Maria Souza", EMAIL, SENHA, "CIDADAO");
        UsuarioRepository espiao = AopTestUtils.getUltimateTargetObject(usuarioRepository);
        doReturn(false).when(espiao).existsByEmail(EMAIL);
    }

    @Test
    @DisplayName("RS-33: o cadastro que perde a corrida pela chave única do e-mail não escreve o e-mail no log (cidadão)")
    void cadastroDeCidadao_quePerdeACorrida_naoDeveEscreverOEmailNoLog(CapturedOutput saida) throws Exception {
        perderACorrida();

        mvc.perform(post("/api/usuarios").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(json(corpoDeCadastro("Outra Pessoa", EMAIL, SENHA, "1990-05-10"))))
                .andExpect(status().isConflict());

        assertThat(contarUsuarios()).isEqualTo(1);
        assertThat(saida.getAll()).doesNotContainIgnoringCase(EMAIL);
    }

    @Test
    @DisplayName("RS-33: o cadastro que perde a corrida pela chave única do e-mail não escreve o e-mail no log (responsável da organização)")
    void cadastroDeOrganizacao_quePerdeACorrida_naoDeveEscreverOEmailNoLog(CapturedOutput saida) throws Exception {
        perderACorrida();
        Map<String, Object> organizacao = new LinkedHashMap<>();
        organizacao.put("nome", "Coletivo Travessia");
        organizacao.put("descricao", "Oficinas gratuitas de leitura e escrita para adultos.");
        organizacao.put("cidade", "Recife");
        organizacao.put("uf", "PE");
        organizacao.put("link", "https://exemplo.org");
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("responsavel", corpoDeCadastro("Outra Pessoa", EMAIL, SENHA, "1990-05-10"));
        corpo.put("organizacao", organizacao);

        mvc.perform(post("/api/organizacoes").with(comTokenCsrf()).contentType(MediaType.APPLICATION_JSON).content(json(corpo)))
                .andExpect(status().isConflict());

        assertThat(contarUsuarios()).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM organizacao", Long.class)).isZero();
        assertThat(saida.getAll()).doesNotContainIgnoringCase(EMAIL);
    }
}
