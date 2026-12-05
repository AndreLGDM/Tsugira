package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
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
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.assertj.core.api.Assertions.within;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import br.com.tsugira.Inicializacao;
import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.VerificacaoDoBancoDeTeste;
import br.com.tsugira.model.DecisaoUsuario;
import br.com.tsugira.repository.DecisaoUsuarioRepository;
import br.com.tsugira.service.TokenService;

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

    // ---------- conta ADMIN única (RS-55, UC-33 diagrama 2; RNF-08 / CA-2, CA-3) ----------

    private static final String EMAIL_ATUAL = "admin@exemplo.org";
    private static final String SENHA_ATUAL = "Atual#Admin2026";
    private static final String EMAIL_ANTIGO = "gate.admin@exemplo.com";
    private static final String SENHA_ANTIGA = "Gate#Admin2026";
    private static final String MOTIVO_DESATIVAR = "ADMIN_EMAIL alterado";
    private static final String MOTIVO_REATIVAR = "ADMIN_EMAIL atual";

    private static Map<String, String> adminAtual(String senha) {
        return Map.of("ADMIN_EMAIL", EMAIL_ATUAL, "ADMIN_SENHA", senha);
    }

    /** Conta gravada direto no banco, com o hash de verdade da senha; ADMIN sem data de nascimento (ADR-017). */
    private static long inserirConta(JdbcTemplate jdbc, String nome, String email, String senha, String perfil, boolean ativo) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES (?, ?, ?, ?, ?, ?, NOW())", nome, email, new BCryptPasswordEncoder(4).encode(senha),
                "ADMIN".equals(perfil) ? null : "1990-05-10", perfil, ativo);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    private static boolean ativa(JdbcTemplate jdbc, long id) {
        return jdbc.queryForObject("SELECT ativo FROM usuario WHERE id = ?", Boolean.class, id);
    }

    private static List<Map<String, Object>> registros(JdbcTemplate jdbc) {
        return jdbc.queryForList("SELECT usuario_id, acao, autor_id, decidido_em, motivo FROM decisao_usuario ORDER BY id");
    }

    private static long numero(Object valor) {
        return ((Number) valor).longValue();
    }

    private static void conferirRegistroDoSistema(Map<String, Object> registro, long usuarioId, String acao, String motivo,
            LocalDateTime agora) {
        assertThat(numero(registro.get("usuario_id"))).isEqualTo(usuarioId);
        assertThat(registro.get("acao")).isEqualTo(acao);
        // autor nulo quer dizer "sistema" (V4_2, PT-6)
        assertThat(registro.get("autor_id")).isNull();
        assertThat(registro.get("motivo")).isEqualTo(motivo);
        assertThat((LocalDateTime) registro.get("decidido_em")).isCloseTo(agora, within(1, ChronoUnit.SECONDS));
    }

    @Test
    @DisplayName("RS-55, RNF-08 / CA-2: ao trocar o ADMIN_EMAIL, a conta nova é criada e a antiga é desativada, com registro do sistema")
    void run_deveDesativarAAntiga_quandoAdminEmailTrocado() {
        long antiga;
        Map<String, Object> antes;
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("ADMIN_EMAIL", EMAIL_ANTIGO, "ADMIN_SENHA", SENHA_ANTIGA))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            antes = jdbc.queryForMap("SELECT id, nome, senha, perfil FROM usuario WHERE email = ?", EMAIL_ANTIGO);
            antiga = numero(antes.get("id"));
        }

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(SENHA_ATUAL))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            LocalDateTime agora = LocalDateTime.now(app.getBean(RelogioAjustavel.class));

            Map<String, Object> depois = jdbc.queryForMap("SELECT nome, senha, perfil, ativo FROM usuario WHERE id = ?", antiga);
            assertThat(ativa(jdbc, antiga)).as("a conta do ADMIN_EMAIL antigo").isFalse();
            assertThat(depois.get("perfil")).isEqualTo("ADMIN");
            assertThat(depois.get("nome")).isEqualTo(antes.get("nome"));
            assertThat(depois.get("senha")).isEqualTo(antes.get("senha"));
            long nova = jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, EMAIL_ATUAL);
            assertThat(ativa(jdbc, nova)).isTrue();
            List<Map<String, Object>> registros = registros(jdbc);
            assertThat(registros).hasSize(1);
            conferirRegistroDoSistema(registros.get(0), antiga, "DESATIVAR", MOTIVO_DESATIVAR, agora);
        }
    }

    @Test
    @DisplayName("RS-55: todas as outras contas ADMIN ativas são desativadas, cada uma com o seu registro")
    void run_deveDesativarTodasAsOutrasAdminAtivas() {
        long[] ids = new long[6];
        Inicializacao.prepararBanco(jdbc -> {
            ids[0] = inserirConta(jdbc, "Administração", EMAIL_ATUAL, SENHA_ATUAL, "ADMIN", true);
            ids[1] = inserirConta(jdbc, "Carla Mendes", "carla@exemplo.com", SENHA_ANTIGA, "ADMIN", true);
            ids[2] = inserirConta(jdbc, "Paulo Rocha", "paulo.admin@exemplo.com", SENHA_ANTIGA, "ADMIN", true);
            ids[3] = inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true);
            ids[4] = inserirConta(jdbc, "Admin Antigo", "antigo.admin@exemplo.com", SENHA_ANTIGA, "ADMIN", false);
            ids[5] = inserirConta(jdbc, "Maria Souza", "maria@exemplo.com", SENHA_ANTIGA, "CIDADAO", true);
        });

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(""))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            LocalDateTime agora = LocalDateTime.now(app.getBean(RelogioAjustavel.class));

            assertThat(ativa(jdbc, ids[0])).as("a conta do ADMIN_EMAIL atual").isTrue();
            assertThat(ativa(jdbc, ids[1])).isFalse();
            assertThat(ativa(jdbc, ids[2])).isFalse();
            assertThat(ativa(jdbc, ids[3])).isFalse();
            assertThat(ativa(jdbc, ids[4])).isFalse();
            assertThat(ativa(jdbc, ids[5])).as("conta que não é ADMIN não muda").isTrue();
            List<Map<String, Object>> registros = registros(jdbc);
            assertThat(registros).extracting(registro -> numero(registro.get("usuario_id")))
                    .containsExactlyInAnyOrder(ids[1], ids[2], ids[3]);
            registros.forEach(registro -> conferirRegistroDoSistema(registro, numero(registro.get("usuario_id")),
                    "DESATIVAR", MOTIVO_DESATIVAR, agora));
        }
    }

    @Test
    @DisplayName("RS-55: a conta do ADMIN_EMAIL atual que estava desativada é reativada, com registro do sistema")
    void run_deveReativarAContaAtual_quandoDesativada() {
        long[] id = new long[1];
        String[] hash = new String[1];
        Inicializacao.prepararBanco(jdbc -> {
            id[0] = inserirConta(jdbc, "Administração", EMAIL_ATUAL, SENHA_ATUAL, "ADMIN", false);
            hash[0] = jdbc.queryForObject("SELECT senha FROM usuario WHERE id = ?", String.class, id[0]);
        });

        // ADMIN_SENHA preenchida com outra senha: só é lida na criação (RS-29)
        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual("Outra#Senha2026"))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            LocalDateTime agora = LocalDateTime.now(app.getBean(RelogioAjustavel.class));

            assertThat(ativa(jdbc, id[0])).isTrue();
            assertThat(jdbc.queryForObject("SELECT senha FROM usuario WHERE id = ?", String.class, id[0])).isEqualTo(hash[0]);
            List<Map<String, Object>> registros = registros(jdbc);
            assertThat(registros).hasSize(1);
            conferirRegistroDoSistema(registros.get(0), id[0], "REATIVAR", MOTIVO_REATIVAR, agora);
        }
    }

    @Test
    @DisplayName("RS-55, RS-33: a reativação da conta do ADMIN_EMAIL atual escreve uma linha de log com o id da conta, sem e-mail")
    void run_deveEscreverIdNoLog_quandoReativaAContaAtual(CapturedOutput saida) {
        long[] id = new long[1];
        Inicializacao.prepararBanco(jdbc -> id[0] = inserirConta(jdbc, "Administração", EMAIL_ATUAL, SENHA_ATUAL, "ADMIN", false));

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(SENHA_ATUAL))) {
            assertThat(ativa(app.getBean(JdbcTemplate.class), id[0])).isTrue();
        }

        // sem outra conta ADMIN, a única linha do AdminInicializador com o id é a da reativação (o texto é do backend-dev)
        Pattern linhaComId = Pattern.compile("AdminInicializador.*\\b" + id[0] + "\\b");
        assertThat(saida.getAll().lines().anyMatch(linha -> linhaComId.matcher(linha).find()))
                .as("uma linha do AdminInicializador com o id da conta reativada").isTrue();
        assertThat(saida.getAll()).doesNotContainIgnoringCase(EMAIL_ATUAL);
    }

    static Stream<Arguments> adminEmailVazio() {
        List<Arguments> casos = new ArrayList<>();
        for (String email : List.of("", "   ")) {
            for (String senha : List.of("", SENHA_DO_ADMIN)) {
                casos.add(Arguments.of(email, senha));
            }
        }
        return casos.stream();
    }

    @ParameterizedTest(name = "ADMIN_EMAIL \"{0}\", ADMIN_SENHA \"{1}\"")
    @MethodSource("adminEmailVazio")
    @DisplayName("RS-55: com ADMIN_EMAIL vazio, nada muda")
    void run_naoDeveMudarNada_quandoAdminEmailVazio(String email, String senha) {
        long[] ids = new long[3];
        Inicializacao.prepararBanco(jdbc -> {
            ids[0] = inserirConta(jdbc, "Carla Mendes", "carla@exemplo.com", SENHA_ANTIGA, "ADMIN", true);
            ids[1] = inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true);
            ids[2] = inserirConta(jdbc, "Admin Antigo", "antigo.admin@exemplo.com", SENHA_ANTIGA, "ADMIN", false);
        });

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(Map.of("ADMIN_EMAIL", email, "ADMIN_SENHA", senha))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);

            assertThat(ativa(jdbc, ids[0])).isTrue();
            assertThat(ativa(jdbc, ids[1])).isTrue();
            assertThat(ativa(jdbc, ids[2])).isFalse();
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario", Long.class)).isEqualTo(3);
            assertThat(registros(jdbc)).isEmpty();
        }
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"CIDADAO", "ORGANIZACAO"})
    @DisplayName("RS-55, RNF-08 / CA-3: ADMIN_EMAIL de conta que não é ADMIN impede o início e não promove")
    void run_deveImpedirInicio_quandoAdminEmailDeContaQueNaoEAdmin(String perfil, CapturedOutput saida) {
        long[] ids = new long[3];
        Inicializacao.prepararBanco(jdbc -> {
            ids[0] = inserirConta(jdbc, "Maria Souza", "maria@exemplo.com", SENHA_ANTIGA, perfil, true);
            ids[1] = inserirConta(jdbc, "Carla Mendes", "carla@exemplo.com", SENHA_ANTIGA, "ADMIN", true);
            ids[2] = inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true);
        });

        Throwable erro = catchThrowable(() -> Inicializacao.reiniciar(Map.of(
                "ADMIN_EMAIL", " Maria@Exemplo.com ", "ADMIN_SENHA", SENHA_DO_ADMIN)).close());

        assertThat(erro).as("o backend não deveria iniciar").isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("ADMIN_EMAIL").doesNotContainIgnoringCase("maria@exemplo.com");
        assertThat(saida.getAll()).doesNotContainIgnoringCase("maria@exemplo.com");
        Inicializacao.lerBanco(jdbc -> {
            assertThat(jdbc.queryForObject("SELECT perfil FROM usuario WHERE id = ?", String.class, ids[0])).isEqualTo(perfil);
            assertThat(ativa(jdbc, ids[1])).isTrue();
            assertThat(ativa(jdbc, ids[2])).isTrue();
            assertThat(registros(jdbc)).isEmpty();
            return null;
        });
    }

    @Test
    @DisplayName("RS-55, RNF-08 / CA-3: ADMIN_EMAIL sem conta e sem ADMIN_SENHA impede o início e não desativa ninguém")
    void run_deveImpedirInicio_quandoSemContaESemSenha() {
        long[] antiga = new long[1];
        Inicializacao.prepararBanco(jdbc -> antiga[0] = inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true));

        Throwable erro = catchThrowable(() -> Inicializacao.reiniciar(adminAtual("")).close());

        assertThat(erro).as("o backend não deveria iniciar").isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("ADMIN_SENHA");
        Inicializacao.lerBanco(jdbc -> {
            assertThat(ativa(jdbc, antiga[0])).isTrue();
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE email = ?", Long.class, EMAIL_ATUAL)).isZero();
            assertThat(registros(jdbc)).isEmpty();
            return null;
        });
    }

    @Test
    @DisplayName("RS-55: subir de novo sem mudança não grava registro")
    void run_naoDeveGravarRegistro_quandoSobeDeNovoSemMudanca() {
        Inicializacao.prepararBanco(jdbc -> inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true));
        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(SENHA_ATUAL))) {
            assertThat(registros(app.getBean(JdbcTemplate.class))).as("a primeira subida desativa a conta antiga").hasSize(1);
        }

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(SENHA_ATUAL))) {
            assertThat(registros(app.getBean(JdbcTemplate.class))).hasSize(1);
        }
    }

    /**
     * Dublê do repositório do histórico que falha ao gravar. Sem @Configuration de propósito: entra só como fonte
     * da subida que o pede, e a varredura de componentes não o encontra.
     */
    static class HistoricoQueFalha {

        @Bean
        @Primary
        DecisaoUsuarioRepository decisaoUsuarioRepositoryQueFalha() {
            DecisaoUsuarioRepository dubl = mock(DecisaoUsuarioRepository.class);
            when(dubl.save(any(DecisaoUsuario.class))).thenThrow(new DataAccessResourceFailureException("falha simulada do histórico"));
            return dubl;
        }
    }

    @Test
    @DisplayName("RS-55, RS-51, RNF-08 / CA-3: se o registro não é gravado, nada muda e o backend não inicia")
    void run_naoDeveMudarNada_quandoORegistroFalha() {
        long[] antiga = new long[1];
        Inicializacao.prepararBanco(jdbc -> antiga[0] = inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true));

        Throwable erro = catchThrowable(() -> Inicializacao.reiniciar(adminAtual(SENHA_ATUAL), HistoricoQueFalha.class).close());

        assertThat(erro).as("o backend não deveria iniciar").isNotNull();
        Inicializacao.lerBanco(jdbc -> {
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE email = ?", Long.class, EMAIL_ATUAL))
                    .as("a conta nova não pode ter ficado").isZero();
            assertThat(ativa(jdbc, antiga[0])).isTrue();
            assertThat(registros(jdbc)).isEmpty();
            return null;
        });
    }

    @Test
    @DisplayName("RS-55, RS-37: a desativação automática apaga o pedido de redefinição pendente da conta antiga")
    void run_deveApagarOPedidoDeRedefinicaoDaContaDesativada() {
        long[] antiga = new long[1];
        Inicializacao.prepararBanco(jdbc -> {
            antiga[0] = inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true);
            jdbc.update("INSERT INTO redefinicao_senha (usuario_id, token_hash, vence_em) VALUES (?, ?, ?)",
                    antiga[0], "a".repeat(64), LocalDateTime.now().plusMinutes(30));
        });

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(SENHA_ATUAL))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);

            assertThat(ativa(jdbc, antiga[0])).isFalse();
            assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM redefinicao_senha WHERE usuario_id = ?", Long.class, antiga[0]))
                    .isZero();
        }
    }

    private static String corpoDeLogin(String email, String senha) {
        return "{\"email\":\"" + email + "\",\"senha\":\"" + senha + "\"}";
    }

    @Test
    @DisplayName("RS-55, RS-03, RS-06, RNF-08 / CA-2: depois da troca, o login da conta antiga responde 401 e o da nova, 200; o token antigo recebe 401")
    void run_depoisDaTroca_deveRecusarALoginAntigoEAceitarONovo() {
        String sessaoAntiga;
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("ADMIN_EMAIL", "", "ADMIN_SENHA", ""))) {
            long antiga = inserirConta(app.getBean(JdbcTemplate.class), "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true);
            sessaoAntiga = TesteDeIntegracao.COOKIE_DE_SESSAO + "=" + app.getBean(TokenService.class).emitirCookie(antiga).getValue();
            assertThat(Inicializacao.pedir(app, "GET", "/api/usuarios/eu", null, sessaoAntiga).statusCode())
                    .as("o token vale antes da troca").isEqualTo(200);
        }

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(SENHA_ATUAL))) {
            HttpResponse<String> loginAntigo = Inicializacao.pedir(app, "POST", "/api/auth/login",
                    corpoDeLogin(EMAIL_ANTIGO, SENHA_ANTIGA), null);
            HttpResponse<String> loginNovo = Inicializacao.pedir(app, "POST", "/api/auth/login",
                    corpoDeLogin(EMAIL_ATUAL, SENHA_ATUAL), null);
            HttpResponse<String> tokenAntigo = Inicializacao.pedir(app, "GET", "/api/usuarios/eu", null, sessaoAntiga);

            assertThat(loginAntigo.statusCode()).isEqualTo(401);
            assertThat(loginAntigo.body()).contains("E-mail ou senha incorretos. Confira os dados e tente de novo.");
            assertThat(loginNovo.statusCode()).isEqualTo(200);
            assertThat(tokenAntigo.statusCode()).isEqualTo(401);
        }
    }

    @Test
    @DisplayName("RS-55, RS-33: a troca do ADMIN_EMAIL não escreve nenhum e-mail no log")
    void run_naoDeveEscreverEmailNoLog_quandoTrocaOAdmin(CapturedOutput saida) {
        long[] antiga = new long[1];
        Inicializacao.prepararBanco(jdbc -> antiga[0] = inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true));

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(SENHA_ATUAL))) {
            assertThat(ativa(app.getBean(JdbcTemplate.class), antiga[0])).isFalse();
        }

        // a linha fixa das desativações, só com o id (o texto da frase é do backend-dev; o teste confere a origem e o id)
        Pattern linhaComId = Pattern.compile("AdminInicializador.*\\b" + antiga[0] + "\\b");
        assertThat(saida.getAll().lines().anyMatch(linha -> linhaComId.matcher(linha).find()))
                .as("uma linha do AdminInicializador com o id da conta desativada").isTrue();
        assertThat(saida.getAll()).doesNotContainIgnoringCase(EMAIL_ANTIGO).doesNotContainIgnoringCase(EMAIL_ATUAL);
    }

    @Test
    @DisplayName("RS-55, RS-19: o contexto que cria e desativa contas ADMIN nos testes conecta ao tsugira_test")
    void reiniciar_deveConectarAoTsugiraTest() {
        Inicializacao.prepararBanco(jdbc -> inserirConta(jdbc, "Teste do Gate", EMAIL_ANTIGO, SENHA_ANTIGA, "ADMIN", true));

        try (ConfigurableApplicationContext app = Inicializacao.reiniciar(adminAtual(SENHA_ATUAL))) {
            assertThat(app.getBean(JdbcTemplate.class).queryForObject("SELECT DATABASE()", String.class)).isEqualTo("tsugira_test");
        }
    }

    // ---------- travas de ambiente: DEMO_SENHA e caixa de envio (RS-29, UC-33 diagramas 1 e 2) ----------

    private static final String DEMO_SENHA = "Demo#Tsugira2026";

    private static long contasDeDemonstracao(JdbcTemplate jdbc) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM usuario WHERE email LIKE '%@example.com'", Long.class);
    }

    @Test
    @DisplayName("RS-29: com DEMO_ATIVA=true e DEMO_SENHA igual a ADMIN_SENHA, o backend não inicia")
    void run_deveImpedirInicio_quandoDemoSenhaIgualAAdminSenha(CapturedOutput saida) {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(Map.of("ADMIN_EMAIL", EMAIL_GRAVADO,
                "ADMIN_SENHA", DEMO_SENHA, "DEMO_ATIVA", "true", "DEMO_SENHA", DEMO_SENHA)).close());

        assertThat(erro).as("o backend não deveria iniciar").isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("DEMO_SENHA").doesNotContain(DEMO_SENHA);
        assertThat(saida.getAll()).doesNotContain(DEMO_SENHA);
        assertThat(Inicializacao.lerBanco(AdminInicializadorTest::contasDeDemonstracao)).isZero();
    }

    @Test
    @DisplayName("RS-29: com DEMO_ATIVA=true e DEMO_SENHA igual à senha gravada do ADMIN, sem ADMIN_SENHA, o backend não inicia")
    void run_deveImpedirInicio_quandoDemoSenhaIgualASenhaGravada(CapturedOutput saida) {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", DEMO_SENHA))) {
            assertThat(admin(app.getBean(JdbcTemplate.class)).get("perfil")).isEqualTo("ADMIN");
        }

        Throwable erro = catchThrowable(() -> Inicializacao.reiniciar(Map.of("ADMIN_EMAIL", EMAIL_GRAVADO, "ADMIN_SENHA", "",
                "DEMO_ATIVA", "true", "DEMO_SENHA", DEMO_SENHA)).close());

        assertThat(erro).as("o backend não deveria iniciar").isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("DEMO_SENHA").doesNotContain(DEMO_SENHA);
        assertThat(saida.getAll()).doesNotContain(DEMO_SENHA);
        assertThat(Inicializacao.lerBanco(AdminInicializadorTest::contasDeDemonstracao)).isZero();
    }

    @Test
    @DisplayName("RS-29: com DEMO_ATIVA=false, senhas iguais não impedem o início")
    void run_deveIniciar_quandoDemoDesligadaComSenhasIguais() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("ADMIN_EMAIL", EMAIL_GRAVADO,
                "ADMIN_SENHA", DEMO_SENHA, "DEMO_ATIVA", "false", "DEMO_SENHA", DEMO_SENHA))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            assertThat(admin(jdbc).get("perfil")).isEqualTo("ADMIN");
            assertThat(contasDeDemonstracao(jdbc)).isZero();
        }
    }

    @Test
    @DisplayName("RS-29: com DEMO_SENHA diferente da senha do ADMIN, o backend inicia e carrega a demonstração")
    void run_deveIniciarECarregarDemo_quandoDemoSenhaDiferente() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("ADMIN_EMAIL", EMAIL_GRAVADO,
                "ADMIN_SENHA", SENHA_DO_ADMIN, "DEMO_ATIVA", "true", "DEMO_SENHA", DEMO_SENHA))) {
            assertThat(contasDeDemonstracao(app.getBean(JdbcTemplate.class))).isPositive();
        }
    }

    private static Map<String, String> smtpConfigurado() {
        Map<String, String> variaveis = new HashMap<>();
        variaveis.put("ADMIN_EMAIL", EMAIL_GRAVADO);
        variaveis.put("ADMIN_SENHA", SENHA_DO_ADMIN);
        variaveis.put("SMTP_HOST", "smtp.exemplo.com");
        variaveis.put("SMTP_PORT", "587");
        variaveis.put("SMTP_USER", "envio@exemplo.com");
        variaveis.put("SMTP_PASSWORD", "segredo-ficticio-de-teste");
        variaveis.put("EMAIL_REMETENTE", "nao-responda@exemplo.com");
        return variaveis;
    }

    static Stream<Arguments> caixasDeEnvioIguaisAoAdmin() {
        return Stream.of(
                Arguments.of("SMTP_USER", "admin.teste@exemplo.com"),
                Arguments.of("SMTP_USER", "Admin.Teste@Exemplo.COM"),
                Arguments.of("SMTP_USER", "  admin.teste@exemplo.com "),
                Arguments.of("EMAIL_REMETENTE", "admin.teste@exemplo.com"),
                Arguments.of("EMAIL_REMETENTE", "Tsugira <admin.teste@exemplo.com>"));
    }

    @ParameterizedTest(name = "{0} = \"{1}\"")
    @MethodSource("caixasDeEnvioIguaisAoAdmin")
    @DisplayName("RS-29: com SMTP configurado e a caixa de envio igual ao ADMIN_EMAIL, o backend não inicia")
    void run_deveImpedirInicio_quandoCaixaDeEnvioIgualAoAdmin(String variavel, String valor, CapturedOutput saida) {
        Map<String, String> variaveis = smtpConfigurado();
        variaveis.put(variavel, valor);

        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(variaveis).close());

        assertThat(erro).as("o backend não deveria iniciar").isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains(variavel).doesNotContainIgnoringCase(EMAIL_GRAVADO)
                .doesNotContain("segredo-ficticio-de-teste");
        assertThat(saida.getAll()).doesNotContainIgnoringCase(EMAIL_GRAVADO);
    }

    @Test
    @DisplayName("RS-29: com a caixa de envio diferente do ADMIN_EMAIL, o backend inicia")
    void run_deveIniciar_quandoCaixaDeEnvioDiferente() {
        Map<String, String> variaveis = smtpConfigurado();
        variaveis.put("EMAIL_REMETENTE", "Tsugira <nao-responda@exemplo.com>");

        try (ConfigurableApplicationContext app = Inicializacao.iniciar(variaveis)) {
            assertThat(admin(app.getBean(JdbcTemplate.class)).get("perfil")).isEqualTo("ADMIN");
        }
    }

    @Test
    @DisplayName("RS-29: sem SMTP_HOST, SMTP_USER igual a ADMIN_EMAIL não impede o início")
    void run_deveIniciar_quandoSemSmtpHostComSmtpUserIgualAoAdmin() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("ADMIN_EMAIL", EMAIL_GRAVADO,
                "ADMIN_SENHA", SENHA_DO_ADMIN, "SMTP_HOST", "", "SMTP_USER", EMAIL_GRAVADO,
                "EMAIL_REMETENTE", EMAIL_GRAVADO))) {
            assertThat(admin(app.getBean(JdbcTemplate.class)).get("perfil")).isEqualTo("ADMIN");
        }
    }

    // ---------- FRONTEND_ORIGEM (RS-41, UC-33 diagrama 1) ----------

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"http://tsugira.exemplo.org", "https://tsugira.exemplo.org/", "https://tsugira.exemplo.org/app",
            "https://tsugira.exemplo.org?x=1", "https://tsugira.exemplo.org#x", "https://alguem@tsugira.exemplo.org",
            "tsugira.exemplo.org", "ftp://tsugira.exemplo.org"})
    @DisplayName("RS-41: fora do perfil dev, FRONTEND_ORIGEM sem https, com caminho ou com barra final impede o início")
    void run_deveImpedirInicio_quandoOrigemForaDaRegra(String origem, CapturedOutput saida) {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(Map.of("FRONTEND_ORIGEM", origem)).close());

        assertThat(erro).as("o backend não deveria iniciar com %s", origem).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("FRONTEND_ORIGEM").doesNotContain(origem);
        assertThat(saida.getAll()).doesNotContain(origem);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"https://tsugira.exemplo.org", "https://tsugira.exemplo.org:8443", "http://localhost:5173",
            "http://127.0.0.1:5173"})
    @DisplayName("RS-41: FRONTEND_ORIGEM https sem caminho e a origem local em http são aceitas")
    void run_deveIniciar_quandoOrigemAceita(String origem) {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("FRONTEND_ORIGEM", origem))) {
            assertThat(app.isActive()).isTrue();
        }
    }

    @Test
    @DisplayName("RS-41: no perfil dev, a origem local com barra final impede o início")
    void run_deveImpedirInicio_quandoOrigemLocalComBarraNoPerfilDev(CapturedOutput saida) {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(Map.of("spring.profiles.active", "dev",
                "FRONTEND_ORIGEM", "http://localhost:5173/")).close());

        assertThat(erro).as("o backend não deveria iniciar").isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("FRONTEND_ORIGEM").doesNotContain("http://localhost:5173/");
        assertThat(saida.getAll()).doesNotContain("http://localhost:5173/");
    }
}
