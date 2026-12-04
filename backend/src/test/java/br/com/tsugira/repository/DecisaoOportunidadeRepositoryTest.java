package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.AcaoOportunidade;
import br.com.tsugira.model.DecisaoOportunidade;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.Perfil;

/** O registro das remoções de oportunidade no MySQL real, schema tsugira_test (UC-16, UC-18; RS-50, ADR-038). */
class DecisaoOportunidadeRepositoryTest extends TesteDeIntegracao {

    @Autowired
    private DecisaoOportunidadeRepository decisaoOportunidadeRepository;

    @Autowired
    private OportunidadeRepository oportunidadeRepository;

    private long inserirUsuario(String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Pessoa Fictícia', ?, ?, '1990-05-10', ?, true, NOW())", email, "x".repeat(60), perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    private long inserirOrganizacao(long usuarioId) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, 'Coletivo Travessia', 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, 'APROVADA', "
                + "NULL, NOW())", usuarioId);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    private long inserirOportunidadeRemovida(long organizacaoId, String titulo) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "SELECT ?, MIN(id), ?, 'Oficina gratuita para montar o primeiro currículo.', 'MULHERES', 'PRESENCIAL', 'Recife', "
                + "'PE', 'Rua da Aurora, 100', '2027-03-01', 20, NULL, true, '2027-03-01 09:00:00', NOW(), ? FROM categoria",
                organizacaoId, titulo, titulo.toLowerCase().replaceAll("[^a-z0-9]", ""));
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    /** Os campos da entidade são os de classes.md; entram por reflexão, sem supor construtor nem setters. */
    private DecisaoOportunidade registro(long oportunidadeId, long autorId, Perfil perfil, LocalDateTime quando, String motivo) {
        Oportunidade oportunidade = oportunidadeRepository.findById(oportunidadeId).orElseThrow();
        DecisaoOportunidade registro = new DecisaoOportunidade();
        ReflectionTestUtils.setField(registro, "oportunidade", oportunidade);
        ReflectionTestUtils.setField(registro, "acao", AcaoOportunidade.REMOVIDA);
        ReflectionTestUtils.setField(registro, "autorId", autorId);
        ReflectionTestUtils.setField(registro, "autorPerfil", perfil);
        ReflectionTestUtils.setField(registro, "decididoEm", quando);
        ReflectionTestUtils.setField(registro, "titulo", ReflectionTestUtils.getField(oportunidade, "titulo"));
        ReflectionTestUtils.setField(registro, "motivo", motivo);
        return registro;
    }

    private List<Map<String, Object>> registrosNoBanco() {
        return jdbc.queryForList("SELECT oportunidade_id, acao, autor_id, autor_perfil, decidido_em, titulo, motivo "
                + "FROM decisao_oportunidade ORDER BY id");
    }

    @Test
    @DisplayName("RS-50: o registro gravado guarda a oportunidade, a ação, o autor, o perfil, a data, o título e o motivo")
    void save_deveGravarOsCamposDoRegistro() {
        long admin = inserirUsuario("admin@exemplo.com", "ADMIN");
        long oportunidade = inserirOportunidadeRemovida(inserirOrganizacao(inserirUsuario("maria@exemplo.com", "ORGANIZACAO")),
                "Mutirao de documentos");

        decisaoOportunidadeRepository.saveAndFlush(registro(oportunidade, admin, Perfil.ADMIN,
                LocalDateTime.of(2026, 12, 1, 10, 0), "Oferece atendimento de saúde, o que o edital não permite"));

        Map<String, Object> gravado = registrosNoBanco().get(0);
        assertThat(((Number) gravado.get("oportunidade_id")).longValue()).isEqualTo(oportunidade);
        assertThat(gravado.get("acao")).isEqualTo("REMOVIDA");
        assertThat(((Number) gravado.get("autor_id")).longValue()).isEqualTo(admin);
        assertThat(gravado.get("autor_perfil")).isEqualTo("ADMIN");
        assertThat(gravado.get("decidido_em")).isEqualTo(LocalDateTime.of(2026, 12, 1, 10, 0));
        assertThat(gravado.get("titulo")).isEqualTo("Mutirao de documentos");
        assertThat(gravado.get("motivo")).isEqualTo("Oferece atendimento de saúde, o que o edital não permite");
    }

    @Test
    @DisplayName("RS-50, RF-12 / CA-3: a leitura dos registros traz só os do perfil pedido e das oportunidades pedidas")
    void findByOportunidadeIdInAndAutorPerfil_deveFiltrarPorOportunidadesEPerfil() {
        long admin = inserirUsuario("admin@exemplo.com", "ADMIN");
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long organizacao = inserirOrganizacao(responsavel);
        long pedida = inserirOportunidadeRemovida(organizacao, "Mutirao de documentos");
        long pelaDona = inserirOportunidadeRemovida(organizacao, "Curso de informatica");
        long naoPedida = inserirOportunidadeRemovida(organizacao, "Oficina de curriculo");
        LocalDateTime quando = LocalDateTime.of(2026, 12, 1, 10, 0);
        decisaoOportunidadeRepository.saveAndFlush(registro(pedida, admin, Perfil.ADMIN, quando, "Motivo do ADMIN, com texto."));
        decisaoOportunidadeRepository.saveAndFlush(registro(pelaDona, responsavel, Perfil.ORGANIZACAO, quando, null));
        decisaoOportunidadeRepository.saveAndFlush(registro(naoPedida, admin, Perfil.ADMIN, quando, "Outro motivo do ADMIN."));

        List<DecisaoOportunidade> registros = decisaoOportunidadeRepository.findByOportunidadeIdInAndAutorPerfil(
                List.of(pedida, pelaDona), Perfil.ADMIN);

        assertThat(registros).extracting(registro -> ReflectionTestUtils.getField(registro, "motivo"))
                .containsExactly("Motivo do ADMIN, com texto.");
    }

    @Test
    @DisplayName("RS-50, RS-32: excluir a conta de quem removeu não é impedido pelo histórico, e os registros continuam iguais")
    void registros_devemContinuarIguais_depoisDeExcluirAContaDeQuemRemoveu() {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        long organizacao = inserirOrganizacao(responsavel);
        long oportunidade = inserirOportunidadeRemovida(organizacao, "Curso de informatica");
        decisaoOportunidadeRepository.saveAndFlush(registro(oportunidade, responsavel, Perfil.ORGANIZACAO,
                LocalDateTime.of(2026, 12, 1, 10, 0), null));
        List<Map<String, Object>> antes = registrosNoBanco();

        // a exclusão da conta (RF-27) desliga a organização do responsável e apaga o usuário
        jdbc.update("UPDATE organizacao SET usuario_id = NULL WHERE id = ?", organizacao);
        jdbc.update("DELETE FROM usuario WHERE id = ?", responsavel);

        assertThat(registrosNoBanco()).isEqualTo(antes);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE id = ?", Long.class, responsavel)).isZero();
    }
}
