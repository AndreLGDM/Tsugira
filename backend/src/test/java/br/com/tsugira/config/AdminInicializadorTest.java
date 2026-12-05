package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import br.com.tsugira.Inicializacao;
import br.com.tsugira.VerificacaoDoBancoDeTeste;

/** UC-33: a conta ADMIN nasce do ambiente na inicialização. */
@ExtendWith({VerificacaoDoBancoDeTeste.class, OutputCaptureExtension.class})
class AdminInicializadorTest {

    private static final String EMAIL_GRAVADO = "admin.teste@exemplo.com";
    private static final String SENHA_DO_ADMIN = "Adm1n#Teste2026";

    private static Map<String, Object> admin(JdbcTemplate jdbc) {
        return jdbc.queryForMap("SELECT * FROM usuario WHERE email = ?", EMAIL_GRAVADO);
    }

    @Test
    @DisplayName("RS-29, RS-01: cria o ADMIN a partir do ambiente, com a senha em BCrypt")
    void run_deveCriarAdmin_quandoVariaveisPresentes() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of(
                "ADMIN_EMAIL", " Admin.Teste@Exemplo.COM ", "ADMIN_SENHA", SENHA_DO_ADMIN))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);

            Map<String, Object> linha = admin(jdbc);
            assertThat(linha.get("perfil")).isEqualTo("ADMIN");
            assertThat(linha.get("nome")).isEqualTo("Administração");
            assertThat(linha.get("data_nascimento")).isNull();
            assertThat(linha.get("ativo")).isIn(true, 1, 1L);
            String hash = (String) linha.get("senha");
            assertThat(hash).isNotEqualTo(SENHA_DO_ADMIN).matches("^\\$2[aby]\\$\\d{2}\\$.{53}$");
            assertThat(Integer.parseInt(hash.substring(4, 6))).isGreaterThanOrEqualTo(10);
            assertThat(new BCryptPasswordEncoder().matches(SENHA_DO_ADMIN, hash)).isTrue();
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE perfil = 'ADMIN'", Long.class)).isEqualTo(1);
        }
    }

    @Test
    @DisplayName("RS-29: não recria nem altera um ADMIN que já existe")
    void run_naoDeveAlterarConta_quandoEmailJaExiste() throws Exception {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of(
                "ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", SENHA_DO_ADMIN))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            jdbc.update("UPDATE usuario SET nome = 'Nome Trocado', senha = ? WHERE email = ?", "y".repeat(60), EMAIL_GRAVADO);

            app.getBean(AdminInicializador.class).run(new DefaultApplicationArguments());

            Map<String, Object> linha = admin(jdbc);
            assertThat(linha.get("nome")).isEqualTo("Nome Trocado");
            assertThat(linha.get("senha")).isEqualTo("y".repeat(60));
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario", Long.class)).isEqualTo(1);
        }
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"senhaSemNumeroAlgum", "adm1n#teste2026", "ADM1N#TESTE2026", "Adm1nTeste2026", "Admín#Teste2026", "Adm1n# Teste2026"})
    @DisplayName("RS-29, RS-02: recusa senha de ADMIN fora da política (sem número, sem maiúscula, sem minúscula, sem símbolo, com acento, com espaço): o backend não inicia e a mensagem não mostra a senha")
    void run_deveImpedirInicio_quandoSenhaForaDaPolitica(String senhaForaDaPolitica, CapturedOutput saida) {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(Map.of(
                "ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", senhaForaDaPolitica)).close());

        assertThat(erro).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("ADMIN_SENHA").doesNotContain(senhaForaDaPolitica);
        assertThat(saida.getAll()).doesNotContain(senhaForaDaPolitica);
    }

    @Test
    @DisplayName("RS-29: sem as variáveis, nenhum ADMIN é criado e o backend inicia")
    void run_naoDeveCriarAdmin_quandoVariaveisAusentes() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("ADMIN_EMAIL", "", "ADMIN_SENHA", ""))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);

            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE perfil = 'ADMIN'", Long.class)).isZero();
        }
    }

    @Test
    @DisplayName("RS-33: a criação do ADMIN não escreve o e-mail nem a senha no log")
    void run_naoDeveEscreverEmailNemSenhaNoLog(CapturedOutput saida) {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of(
                "ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", SENHA_DO_ADMIN))) {
            assertThat(saida.getAll()).doesNotContain(EMAIL_GRAVADO, SENHA_DO_ADMIN);
        }
    }

    // ---------- CONTATO_EMAIL (IN-5, fatia 6; UC-33) ----------

    static Stream<Arguments> contatosIguaisAoAdmin() {
        List<Arguments> casos = new ArrayList<>();
        for (String perfil : List.of("padrão", "dev")) {
            casos.add(Arguments.of(perfil, "idêntico", EMAIL_GRAVADO));
            casos.add(Arguments.of(perfil, "só em maiúsculas", "Admin.Teste@Exemplo.COM"));
            casos.add(Arguments.of(perfil, "com espaços nas pontas", "  admin.teste@exemplo.com "));
        }
        return casos.stream();
    }

    @ParameterizedTest(name = "perfil {0}, CONTATO_EMAIL {1}")
    @MethodSource("contatosIguaisAoAdmin")
    @DisplayName("RS-29: com CONTATO_EMAIL igual a ADMIN_EMAIL, o backend não inicia")
    void run_deveImpedirInicio_quandoContatoIgualAoAdminDepoisDeNormalizar(String perfil, String caso, String contato,
            CapturedOutput saida) {
        Map<String, String> variaveis = new HashMap<>(Map.of(
                "ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", SENHA_DO_ADMIN, "CONTATO_EMAIL", contato));
        if ("dev".equals(perfil)) {
            variaveis.put("spring.profiles.active", "dev");
        }

        // RS-16: a comparação é depois de aparar e passar a minúsculas, dos dois lados
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(variaveis).close());

        assertThat(erro).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("CONTATO_EMAIL")
                .doesNotContainIgnoringCase(EMAIL_GRAVADO);
        assertThat(saida.getAll()).contains("CONTATO_EMAIL").doesNotContainIgnoringCase(EMAIL_GRAVADO);
    }

    @ParameterizedTest(name = "CONTATO_EMAIL \"{0}\"")
    @ValueSource(strings = {"", "   "})
    @DisplayName("RS-29: fora do perfil dev, sem CONTATO_EMAIL, o backend não inicia")
    void run_deveImpedirInicio_quandoSemContatoForaDoPerfilDev(String contato, CapturedOutput saida) {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(Map.of(
                "ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", SENHA_DO_ADMIN, "CONTATO_EMAIL", contato)).close());

        assertThat(erro).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("Defina CONTATO_EMAIL.").doesNotContain(EMAIL_GRAVADO);
        assertThat(saida.getAll()).contains("CONTATO_EMAIL").doesNotContainIgnoringCase(EMAIL_GRAVADO);
    }

    @Test
    @DisplayName("RS-29: no perfil dev, sem CONTATO_EMAIL, o backend inicia")
    void run_deveIniciar_quandoSemContatoNoPerfilDev() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("spring.profiles.active", "dev",
                "ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", SENHA_DO_ADMIN, "CONTATO_EMAIL", ""))) {
            assertThat(app.isActive()).isTrue();
        }
    }

    @Test
    @DisplayName("RS-29: com CONTATO_EMAIL diferente de ADMIN_EMAIL, o backend inicia")
    void run_deveIniciar_quandoContatoDiferenteDoAdmin() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of(
                "ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", SENHA_DO_ADMIN, "CONTATO_EMAIL", "equipe@exemplo.org"))) {
            assertThat(admin(app.getBean(JdbcTemplate.class)).get("perfil")).isEqualTo("ADMIN");
        }
    }
}
