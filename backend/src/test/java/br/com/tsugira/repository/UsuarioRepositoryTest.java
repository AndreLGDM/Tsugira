package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;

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

    // ---------- listarComFiltros (UC-31, publicação de teste; RF-25 / CA-11, CA-13) ----------

    private static final PageRequest PRIMEIRA_PAGINA = PageRequest.of(0, 20, Sort.by("id"));

    private long maria;
    private long joao;
    private long jose;
    private long carla;

    /** Os quatro usuários de RF-25 / CA-11 a CA-16; João inativo. */
    private void gravarOsQuatro() {
        maria = gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "CIDADAO");
        joao = gravarUsuario("João Lima", "joao@exemplo.com", "Tsugira#2026a", "CIDADAO");
        jdbc.update("UPDATE usuario SET ativo = false WHERE id = ?", joao);
        jose = gravarUsuario("José Araújo", "contato@travessia.org", "Tsugira#2026a", "ORGANIZACAO");
        carla = gravarUsuario("Carla Mendes", "carla@exemplo.com", "Tsugira#2026a", "ADMIN");
    }

    private List<Long> ids(Boolean ativo, Perfil perfil, String busca) {
        return usuarioRepository.listarComFiltros(ativo, perfil, busca, PRIMEIRA_PAGINA).getContent().stream()
                .map(Usuario::getId).toList();
    }

    @Test
    @DisplayName("RF-25 / CA-11, RS-16: listarComFiltros ignora os filtros nulos e combina situação e perfil, na ordem do id")
    void listarComFiltros_deveIgnorarNulosECombinarFiltros() {
        gravarOsQuatro();

        assertThat(ids(null, null, null)).containsExactly(maria, joao, jose, carla);
        assertThat(ids(true, null, null)).containsExactly(maria, jose, carla);
        assertThat(ids(false, null, null)).containsExactly(joao);
        assertThat(ids(null, Perfil.CIDADAO, null)).containsExactly(maria, joao);
        assertThat(ids(true, Perfil.CIDADAO, null)).containsExactly(maria);
        assertThat(ids(false, Perfil.ADMIN, null)).isEmpty();
    }

    @Test
    @DisplayName("RF-25 / CA-13, RS-16: a busca de usuários compara o nome sem diferenciar maiúsculas nem acentos e o e-mail em minúsculas")
    void listarComFiltros_deveBuscarNoNomeENoEmail() {
        gravarOsQuatro();

        // o service já passou o termo a minúsculas (classes.md, UsuarioService.listar)
        assertThat(ids(null, null, "souza")).containsExactly(maria);
        assertThat(ids(null, null, "jose")).as("sem acento encontra José").containsExactly(jose);
        assertThat(ids(null, null, "araujo")).containsExactly(jose);
        assertThat(ids(null, null, "travessia")).as("pelo e-mail").containsExactly(jose);
        assertThat(ids(null, null, "exemplo")).containsExactly(maria, joao, carla);
        assertThat(ids(true, null, "lima")).as("a busca combina com a situação").isEmpty();
        assertThat(ids(null, Perfil.CIDADAO, "exemplo")).containsExactly(maria, joao);
    }

    @Test
    @DisplayName("RS-16: a busca de usuários só compara nome e e-mail")
    void listarComFiltros_naoDeveCompararOutrosCampos() {
        gravarOsQuatro();

        // o hash da senha começa com $2a$04$, a data de nascimento é 1990-05-10 e o perfil é texto: nada disso casa
        assertThat(ids(null, null, "$2a$")).isEmpty();
        assertThat(ids(null, null, "1990")).isEmpty();
        assertThat(ids(null, null, "cidadao")).isEmpty();
        assertThat(ids(null, null, "admin")).isEmpty();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"%%", "_o", "%", "_", "'", "\"", "\\"})
    @DisplayName("RS-18: a busca de usuários trata aspas, % e _ como texto")
    void listarComFiltros_deveTratarCuringasComoTexto(String termo) {
        gravarOsQuatro();

        assertThat(ids(null, null, termo)).isEmpty();
    }

    @Test
    @DisplayName("RS-18: a busca de usuários encontra %, _, aspas e a barra invertida quando estão no nome")
    void listarComFiltros_deveEncontrarCaracteresEspeciaisComoTexto() {
        long cem = gravarUsuario("Rede 100% Acesso", "rede100@exemplo.com", "Tsugira#2026a", "ORGANIZACAO");
        gravarUsuario("Rede 1000 Acesso", "rede1000@exemplo.com", "Tsugira#2026a", "ORGANIZACAO");
        long sublinhado = gravarUsuario("Ana_Lima", "ana@exemplo.com", "Tsugira#2026a", "CIDADAO");
        long aspas = gravarUsuario("Maria D'Ávila", "mdavila@exemplo.com", "Tsugira#2026a", "CIDADAO");
        long barra = gravarUsuario("Barra\\Invertida", "barra@exemplo.com", "Tsugira#2026a", "CIDADAO");

        assertThat(ids(null, null, "100%")).containsExactly(cem);
        assertThat(ids(null, null, "a_l")).containsExactly(sublinhado);
        assertThat(ids(null, null, "d'a")).containsExactly(aspas);
        assertThat(ids(null, null, "a\\i")).containsExactly(barra);
    }

    @Test
    @DisplayName("RS-26: listarComFiltros pagina com filtro e busca e conta o total certo")
    void listarComFiltros_devePaginarEContar() {
        for (int i = 0; i < 5; i++) {
            gravarUsuario("Pessoa " + i, "pessoa" + i + "@exemplo.com", "Tsugira#2026a", "CIDADAO");
        }
        gravarUsuario("Outra Pessoa", "outra@travessia.org", "Tsugira#2026a", "CIDADAO");

        Page<Usuario> pagina = usuarioRepository.listarComFiltros(true, Perfil.CIDADAO, "exemplo", PageRequest.of(1, 2, Sort.by("id")));

        assertThat(pagina.getTotalElements()).isEqualTo(5);
        assertThat(pagina.getTotalPages()).isEqualTo(3);
        assertThat(pagina.getContent()).extracting(Usuario::getEmail).containsExactly("pessoa2@exemplo.com", "pessoa3@exemplo.com");
    }

    // ---------- findByPerfilAndAtivoTrueAndIdNot (UC-33, RS-55) ----------

    @Test
    @DisplayName("RS-55: findByPerfilAndAtivoTrueAndIdNot traz as outras contas ADMIN ativas, sem a atual, as desativadas nem outro perfil")
    void findByPerfilAndAtivoTrueAndIdNot_deveTrazerSoAsOutrasAdminAtivas() {
        long atual = gravarUsuario("Administração", "admin@exemplo.org", "Tsugira#2026a", "ADMIN");
        long outra = gravarUsuario("Carla Mendes", "carla@exemplo.com", "Tsugira#2026a", "ADMIN");
        long gate = gravarUsuario("Teste do Gate", "gate.admin@exemplo.com", "Tsugira#2026a", "ADMIN");
        long desativada = gravarUsuario("Admin Antigo", "antigo.admin@exemplo.com", "Tsugira#2026a", "ADMIN");
        jdbc.update("UPDATE usuario SET ativo = false WHERE id = ?", desativada);
        gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "CIDADAO");

        assertThat(usuarioRepository.findByPerfilAndAtivoTrueAndIdNot(Perfil.ADMIN, atual)).extracting(Usuario::getId)
                .containsExactlyInAnyOrder(outra, gate);
    }
}
