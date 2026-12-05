package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDateTime;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.RedefinicaoSenha;

/** O pedido de redefinição de senha no MySQL real, schema tsugira_test (UC-36, UC-37, UC-08; RS-37). */
class RedefinicaoSenhaRepositoryTest extends TesteDeIntegracao {

    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 0);

    @Autowired
    private RedefinicaoSenhaRepository redefinicaoSenhaRepository;

    @Autowired
    private PlatformTransactionManager transacoes;

    private long maria() {
        return gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "CIDADAO");
    }

    private void gravarPedido(long usuarioId, String tokenHash, LocalDateTime venceEm) {
        jdbc.update("INSERT INTO redefinicao_senha (usuario_id, token_hash, vence_em) VALUES (?, ?, ?)", usuarioId, tokenHash,
                venceEm);
    }

    private long contarPedidos() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM redefinicao_senha", Long.class);
    }

    // consumir e deleteByUsuarioId alteram dados: rodam dentro de transação, como nos services (classes.md, item 12)
    private <T> T emTransacao(java.util.function.Supplier<T> trabalho) {
        return new TransactionTemplate(transacoes).execute(status -> trabalho.get());
    }

    @Test
    @DisplayName("RS-37: o consumo do token é atômico e respeita o vencimento")
    void consumir_deveGastarUmaVez_eRespeitarOVencimento() {
        long id = maria();
        String hash = "a".repeat(64);
        gravarPedido(id, hash, AGORA.plusMinutes(30));

        assertThat(this.<Integer>emTransacao(() -> redefinicaoSenhaRepository.consumir(hash, AGORA))).isEqualTo(1);
        assertThat(this.<Integer>emTransacao(() -> redefinicaoSenhaRepository.consumir(hash, AGORA))).isZero();
        assertThat(contarPedidos()).isZero();
    }

    @Test
    @DisplayName("RS-37: o token vencido não é consumido")
    void consumir_naoDeveGastarOTokenVencido() {
        long id = maria();
        String hash = "b".repeat(64);
        gravarPedido(id, hash, AGORA);

        assertThat(this.<Integer>emTransacao(() -> redefinicaoSenhaRepository.consumir(hash, AGORA))).isZero();
        assertThat(this.<Integer>emTransacao(() -> redefinicaoSenhaRepository.consumir(hash, AGORA.plusMinutes(1)))).isZero();
        assertThat(this.<Integer>emTransacao(() -> redefinicaoSenhaRepository.consumir("c".repeat(64), AGORA.minusMinutes(1)))).isZero();
    }

    @Test
    @DisplayName("RS-37: a exclusão da conta apaga o pedido de redefinição pendente")
    void deleteByUsuarioId_deveApagarOPedidoDaConta() {
        long id = maria();
        long outra = gravarUsuario("Joana Lima", "joana@exemplo.com", "Tsugira#2026a", "CIDADAO");
        gravarPedido(id, "a".repeat(64), AGORA.plusMinutes(30));
        gravarPedido(outra, "b".repeat(64), AGORA.plusMinutes(30));

        assertThat(this.<Long>emTransacao(() -> redefinicaoSenhaRepository.deleteByUsuarioId(id))).isEqualTo(1);

        assertThat(contarPedidos()).isEqualTo(1);
        assertThat(redefinicaoSenhaRepository.findByUsuarioId(outra)).isPresent();
    }

    @Test
    @DisplayName("RS-37: o pedido é encontrado pelo hash e pela conta, e cada conta tem um só")
    void findByTokenHashEFindByUsuarioId_deveEncontrarOPedido_eOBancoRecusaOSegundo() {
        long id = maria();
        gravarPedido(id, "a".repeat(64), AGORA.plusMinutes(30));

        RedefinicaoSenha pedido = redefinicaoSenhaRepository.findByTokenHash("a".repeat(64)).orElseThrow();
        assertThat(org.springframework.test.util.ReflectionTestUtils.getField(pedido, "venceEm")).isEqualTo(AGORA.plusMinutes(30));
        assertThat(redefinicaoSenhaRepository.findByUsuarioId(id)).isPresent();
        assertThat(redefinicaoSenhaRepository.findByTokenHash("b".repeat(64))).isEmpty();
        assertThatThrownBy(() -> gravarPedido(id, "b".repeat(64), AGORA.plusMinutes(30)))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
