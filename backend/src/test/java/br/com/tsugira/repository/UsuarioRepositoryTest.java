package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;

import br.com.tsugira.TesteDeIntegracao;

/** Restrições e consultas de usuario no MySQL real, schema tsugira_test. */
class UsuarioRepositoryTest extends TesteDeIntegracao {

    @Autowired
    private UsuarioRepository usuarioRepository;

    private void inserir(String email) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Maria Souza', ?, ?, '1990-05-10', 'CIDADAO', true, NOW())", email, "x".repeat(60));
    }

    @Test
    @DisplayName("RS-19: os testes conectam como tsugira_app")
    void conexao_deveUsarTsugiraApp() {
        assertThat(jdbc.queryForObject("SELECT CURRENT_USER()", String.class)).startsWith("tsugira_app@");
    }

    @Test
    @DisplayName("RS-19: os testes conectam ao schema tsugira_test")
    void conexao_deveUsarSchemaTsugiraTest() {
        assertThat(jdbc.queryForObject("SELECT DATABASE()", String.class)).isEqualTo("tsugira_test");
    }

    @Test
    @DisplayName("RF-01 / CA-2: existsByEmail encontra o e-mail já cadastrado e o banco recusa o repetido")
    void existsByEmail_deveEncontrar_eBancoDeveRecusarRepetido() {
        inserir("maria@exemplo.com");

        assertThat(usuarioRepository.existsByEmail("maria@exemplo.com")).isTrue();
        assertThat(usuarioRepository.existsByEmail("joao@exemplo.com")).isFalse();
        assertThatThrownBy(() -> inserir("maria@exemplo.com")).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    @DisplayName("RS-16: o e-mail só encontra a conta na forma gravada (acento e largura cheia não encontram)")
    void findByEmail_deveEncontrarSoAFormaGravada() {
        inserir("maria@exemplo.com");

        assertThat(usuarioRepository.findByEmail("maria@exemplo.com"))
                .hasValueSatisfying(usuario -> assertThat(usuario.getEmail()).isEqualTo("maria@exemplo.com"));
        assertThat(usuarioRepository.findByEmail("mária@exemplo.com")).isEmpty();
        assertThat(usuarioRepository.findByEmail("ｍaria@exemplo.com")).isEmpty();
        assertThat(usuarioRepository.existsByEmail("mária@exemplo.com")).isFalse();
        assertThat(usuarioRepository.existsByEmail("ｍaria@exemplo.com")).isFalse();
    }

    @Test
    @DisplayName("RS-16: o banco recusa e-mail com maiúscula")
    void banco_deveRecusarEmailComMaiuscula() {
        assertThatThrownBy(() -> inserir("Maria@exemplo.com"))
                .isInstanceOf(DataAccessException.class)
                .hasMessageContaining("chk_usuario_email_minusculo");
    }
}
