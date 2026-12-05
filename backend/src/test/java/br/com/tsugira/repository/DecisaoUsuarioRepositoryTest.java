package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.AcaoUsuario;
import br.com.tsugira.model.DecisaoUsuario;

/** O histórico de desativação de usuários no MySQL real, schema tsugira_test (UC-32, RS-51, SG-6). */
class DecisaoUsuarioRepositoryTest extends TesteDeIntegracao {

    private static final String MOTIVO = "Conta usada para divulgar golpe de emprego.";

    @Autowired
    private DecisaoUsuarioRepository decisaoUsuarioRepository;

    /** Os campos são os de classes.md (DecisaoUsuario); entram por reflexão, sem supor construtor nem setters. */
    private static DecisaoUsuario registro(long usuarioId, AcaoUsuario acao, Long autorId, LocalDateTime decididoEm, String motivo) {
        DecisaoUsuario registro = BeanUtils.instantiateClass(DecisaoUsuario.class);
        ReflectionTestUtils.setField(registro, "usuarioId", usuarioId);
        ReflectionTestUtils.setField(registro, "acao", acao);
        ReflectionTestUtils.setField(registro, "autorId", autorId);
        ReflectionTestUtils.setField(registro, "decididoEm", decididoEm);
        ReflectionTestUtils.setField(registro, "motivo", motivo);
        return registro;
    }

    private List<Map<String, Object>> registrosNoBanco() {
        return jdbc.queryForList("SELECT usuario_id, acao, autor_id, decidido_em, motivo FROM decisao_usuario ORDER BY id");
    }

    @Test
    @DisplayName("RS-51: o registro gravado guarda a conta alvo, a ação, o autor, a data e o motivo")
    void save_deveGuardarAlvoAcaoAutorDataEMotivo() {
        long maria = gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "CIDADAO");
        long admin = gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", "Tsugira#2026a", "ADMIN");
        LocalDateTime quando = LocalDateTime.of(2026, 12, 1, 10, 30, 15);

        decisaoUsuarioRepository.save(registro(maria, AcaoUsuario.DESATIVAR, admin, quando, MOTIVO));
        decisaoUsuarioRepository.save(registro(maria, AcaoUsuario.REATIVAR, admin, quando.plusHours(1), null));

        List<Map<String, Object>> registros = registrosNoBanco();
        assertThat(registros).hasSize(2);
        assertThat(((Number) registros.get(0).get("usuario_id")).longValue()).isEqualTo(maria);
        assertThat(registros.get(0).get("acao")).isEqualTo("DESATIVAR");
        assertThat(((Number) registros.get(0).get("autor_id")).longValue()).isEqualTo(admin);
        assertThat(registros.get(0).get("decidido_em")).isEqualTo(quando);
        assertThat(registros.get(0).get("motivo")).isEqualTo(MOTIVO);
        assertThat(registros.get(1).get("acao")).isEqualTo("REATIVAR");
        assertThat(registros.get(1).get("motivo")).isNull();
    }

    @Test
    @DisplayName("RS-51, RS-32: excluir a conta que tem registro de desativação não é impedido pelo histórico, e os registros continuam iguais")
    void exclusaoDaConta_naoDeveSerImpedida_eOsRegistrosContinuam() {
        long maria = gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "CIDADAO");
        long admin = gravarUsuario("Carla Mendes", "carla.admin@exemplo.com", "Tsugira#2026a", "ADMIN");
        LocalDateTime quando = LocalDateTime.of(2026, 12, 1, 10, 30, 15);
        decisaoUsuarioRepository.save(registro(maria, AcaoUsuario.DESATIVAR, admin, quando, MOTIVO));
        decisaoUsuarioRepository.save(registro(maria, AcaoUsuario.REATIVAR, admin, quando.plusHours(1), null));
        List<Map<String, Object>> antes = registrosNoBanco();

        jdbc.update("DELETE FROM usuario WHERE id = ?", maria);
        jdbc.update("DELETE FROM usuario WHERE id = ?", admin);

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario", Long.class)).isZero();
        assertThat(registrosNoBanco()).isEqualTo(antes);
        // RS-32: o registro não copia nome nem e-mail
        assertThat(jdbc.queryForList("SHOW COLUMNS FROM decisao_usuario"))
                .extracting(coluna -> coluna.get("Field"))
                .containsExactlyInAnyOrder("id", "usuario_id", "acao", "autor_id", "decidido_em", "motivo");
    }

    @Test
    @DisplayName("RS-55, RS-51: o histórico aceita registro sem autor")
    void save_deveAceitarRegistroSemAutor() {
        long antiga = gravarUsuario("Teste do Gate", "gate.admin@exemplo.com", "Tsugira#2026a", "ADMIN");
        LocalDateTime quando = LocalDateTime.of(2026, 12, 1, 10, 30);

        // autor nulo quer dizer "sistema" (V4_2): a desativação feita pela inicialização (UC-33)
        decisaoUsuarioRepository.save(registro(antiga, AcaoUsuario.DESATIVAR, null, quando, "ADMIN_EMAIL alterado"));

        List<Map<String, Object>> registros = registrosNoBanco();
        assertThat(registros).hasSize(1);
        assertThat(((Number) registros.get(0).get("usuario_id")).longValue()).isEqualTo(antiga);
        assertThat(registros.get(0).get("acao")).isEqualTo("DESATIVAR");
        assertThat(registros.get(0).get("autor_id")).isNull();
        assertThat(registros.get(0).get("decidido_em")).isEqualTo(quando);
        assertThat(registros.get(0).get("motivo")).isEqualTo("ADMIN_EMAIL alterado");
        DecisaoUsuario lido = decisaoUsuarioRepository.findAll().get(0);
        assertThat(ReflectionTestUtils.getField(lido, "autorId")).isNull();
    }
}
