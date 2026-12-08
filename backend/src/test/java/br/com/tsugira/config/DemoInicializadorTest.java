package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import br.com.tsugira.Inicializacao;

/**
 * A carga dos dados de demonstração na inicialização (UC-34; RNF-08, RS-27, RS-29). Cada teste sobe o
 * backend com as variáveis escolhidas; o Flyway recria o schema tsugira_test a cada subida.
 * Os e-mails das contas de demonstração não estão fixados nos diagramas: o teste os lê do banco.
 */
@ExtendWith(OutputCaptureExtension.class)
class DemoInicializadorTest {

    private static final String DEMO_SENHA = "Demo#Tsugira2026";
    private static final String ADMIN_EMAIL = "admin.demo@exemplo.com";

    private static Map<String, String> demoLigada(String... pares) {
        Map<String, String> variaveis = new HashMap<>();
        variaveis.put("DEMO_ATIVA", "true");
        variaveis.put("DEMO_SENHA", DEMO_SENHA);
        variaveis.put("ADMIN_EMAIL", ADMIN_EMAIL);
        for (int i = 0; i < pares.length; i += 2) {
            variaveis.put(pares[i], pares[i + 1]);
        }
        return variaveis;
    }

    private static long contar(JdbcTemplate jdbc, String sql, Object... argumentos) {
        return jdbc.queryForObject(sql, Long.class, argumentos);
    }

    /** O que a carga grava, em números, para conferir que uma segunda execução não grava nada. */
    private static List<Long> totais(JdbcTemplate jdbc) {
        return List.of(contar(jdbc, "SELECT COUNT(*) FROM usuario"), contar(jdbc, "SELECT COUNT(*) FROM organizacao"),
                contar(jdbc, "SELECT COUNT(*) FROM oportunidade"), contar(jdbc, "SELECT COUNT(*) FROM inscricao"),
                contar(jdbc, "SELECT COUNT(*) FROM decisao_organizacao"));
    }

    private static List<String> emailsDaDemonstracao(JdbcTemplate jdbc) {
        return jdbc.queryForList("SELECT email FROM usuario WHERE email <> ? ORDER BY id", String.class, ADMIN_EMAIL);
    }

    /** Apaga tudo o que a carga gravou, deixando só o ADMIN. */
    private static void apagarADemonstracao(JdbcTemplate jdbc) {
        jdbc.update("DELETE FROM inscricao");
        jdbc.update("DELETE FROM decisao_oportunidade");
        jdbc.update("DELETE FROM oportunidade");
        jdbc.update("DELETE FROM decisao_conferencia");
        jdbc.update("DELETE FROM decisao_organizacao");
        jdbc.update("DELETE FROM organizacao");
        jdbc.update("DELETE FROM redefinicao_senha");
        jdbc.update("DELETE FROM decisao_usuario");
        jdbc.update("DELETE FROM usuario WHERE email <> ?", ADMIN_EMAIL);
    }

    private static Map<String, Object> conta(JdbcTemplate jdbc, String email) {
        return jdbc.queryForMap("SELECT id, nome, senha, perfil, ativo, data_nascimento FROM usuario WHERE email = ?", email);
    }

    private static void rodarDeNovo(ConfigurableApplicationContext app) throws Exception {
        app.getBean(DemoInicializador.class).run(new DefaultApplicationArguments());
    }

    @Test
    @DisplayName("RNF-08: carrega um usuário de cada perfil, organizações nos três status e oportunidades em mais de uma cidade, ao menos uma para mulheres")
    void run_deveCarregarOsDadosDeDemonstracao() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(demoLigada())) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);

            assertThat(jdbc.queryForList("SELECT DISTINCT perfil FROM usuario", String.class))
                    .containsExactlyInAnyOrder("CIDADAO", "ORGANIZACAO", "ADMIN");
            assertThat(jdbc.queryForList("SELECT DISTINCT status FROM organizacao", String.class))
                    .containsExactlyInAnyOrder("PENDENTE", "APROVADA", "REJEITADA");
            assertThat(contar(jdbc, "SELECT COUNT(DISTINCT cidade) FROM oportunidade")).isGreaterThan(1);
            assertThat(contar(jdbc, "SELECT COUNT(*) FROM oportunidade WHERE publico_prioritario = 'MULHERES'")).isPositive();
            // RS-15: cada decisão de demonstração deixa registro no histórico, com o ADMIN como autor
            assertThat(contar(jdbc, "SELECT COUNT(*) FROM decisao_organizacao d JOIN usuario u ON u.id = d.autor_id "
                    + "WHERE u.email = ?", ADMIN_EMAIL)).isGreaterThanOrEqualTo(2);
            // RS-01, RS-29: as contas passam pelo BCrypt, nenhuma senha em texto puro
            assertThat(jdbc.queryForList("SELECT senha FROM usuario", String.class)).allMatch(hash -> hash.startsWith("$2"))
                    .doesNotContain(DEMO_SENHA);
        }
    }

    @Test
    @DisplayName("RNF-08: as quatro oportunidades de demonstração nascem com as descrições novas (descrição no cartão)")
    void run_deveCriarAsOportunidadesComAsDescricoesNovas() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(demoLigada())) {
            Map<String, String> descricaoPorTitulo = new HashMap<>();
            app.getBean(JdbcTemplate.class).queryForList("SELECT titulo, descricao FROM oportunidade")
                    .forEach(linha -> descricaoPorTitulo.put((String) linha.get("titulo"), (String) linha.get("descricao")));

            assertThat(descricaoPorTitulo).containsExactlyInAnyOrderEntriesOf(Map.of(
                    "Informática básica para adultos",
                    "Curso de computador e internet, do zero, em turmas pequenas e com material emprestado.",
                    "Segurança na internet e golpes digitais",
                    "Oficina para usar o celular com segurança, reconhecer golpes no WhatsApp e no PIX e proteger contas e senhas.",
                    "Costura e geração de renda para mulheres",
                    "Curso de corte e costura para iniciantes, com orientação para vender o que produz e ganhar uma renda extra.",
                    "Orientação para primeiro emprego formal",
                    "Encontro para montar o currículo, treinar para a entrevista e conseguir o primeiro trabalho com carteira assinada."));
        }
    }

    @Test
    @DisplayName("RNF-08: não carrega duas vezes")
    void run_naoDeveCarregarDuasVezes() throws Exception {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(demoLigada())) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            List<Long> depoisDaPrimeira = totais(jdbc);

            rodarDeNovo(app);

            assertThat(totais(jdbc)).isEqualTo(depoisDaPrimeira);
        }
    }

    @Test
    @DisplayName("RNF-08 / CA-1, RS-29: com qualquer e-mail da demonstração no banco, não grava nada, não troca a senha da conta e inicia")
    void run_comQualquerEmailDaDemonstracao_naoDeveGravarNada() throws Exception {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(demoLigada())) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            List<String> emails = emailsDaDemonstracao(jdbc);
            assertThat(emails).hasSizeGreaterThanOrEqualTo(2);

            for (String email : emails) {
                apagarADemonstracao(jdbc);
                jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                        + "VALUES ('Conta que sobrou', ?, ?, '1990-05-10', 'CIDADAO', true, NOW())",
                        email, new BCryptPasswordEncoder(4).encode("Tsugira#2026a"));
                List<Long> antes = totais(jdbc);
                Map<String, Object> contaAntes = conta(jdbc, email);

                assertThatCode(() -> rodarDeNovo(app)).as("com %s no banco", email).doesNotThrowAnyException();

                assertThat(totais(jdbc)).as("com %s no banco", email).isEqualTo(antes);
                // RS-29: a conta que já existe nunca tem a senha nem outro dado trocado pela carga
                assertThat(conta(jdbc, email)).as("com %s no banco", email).isEqualTo(contaAntes);
            }
        }
    }

    @Test
    @DisplayName("RNF-08 / CA-1: com a conta de demonstração do cidadão excluída, inicia de novo sem erro")
    void run_comACidadaExcluida_deveIniciarDeNovoSemErro() throws Exception {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(demoLigada())) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);
            Long cidada = jdbc.queryForObject("SELECT MIN(id) FROM usuario WHERE perfil = 'CIDADAO'", Long.class);
            jdbc.update("DELETE FROM inscricao WHERE usuario_id = ?", cidada);
            jdbc.update("DELETE FROM usuario WHERE id = ?", cidada);
            List<Long> antes = totais(jdbc);

            assertThatCode(() -> rodarDeNovo(app)).doesNotThrowAnyException();

            assertThat(totais(jdbc)).isEqualTo(antes);
        }
    }

    @Test
    @DisplayName("RNF-08: falha com mensagem clara sem a conta ADMIN")
    void run_deveImpedirInicio_semAContaAdmin() {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(demoLigada("ADMIN_EMAIL", "", "ADMIN_SENHA", "")));

        assertThat(erro).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("ADMIN");
    }

    @Test
    @DisplayName("RS-29: com DEMO_ATIVA desligada, nada é carregado")
    void run_naoDeveCarregar_quandoDesligada() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(Map.of("DEMO_ATIVA", "false", "DEMO_SENHA", DEMO_SENHA))) {
            JdbcTemplate jdbc = app.getBean(JdbcTemplate.class);

            assertThat(contar(jdbc, "SELECT COUNT(*) FROM usuario")).isEqualTo(1);
            assertThat(contar(jdbc, "SELECT COUNT(*) FROM organizacao")).isZero();
        }
    }

    @Test
    @DisplayName("RS-27, RS-29: com a carga ligada e sem DEMO_SENHA, o backend não inicia")
    void run_deveImpedirInicio_semDemoSenha() {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(demoLigada("DEMO_SENHA", "")));

        assertThat(erro).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).contains("DEMO_SENHA");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"demo#tsugira2026", "Demo#Tsugirá2026", "Demo2026"})
    @DisplayName("RS-02, RS-29: com DEMO_SENHA fora da política, o backend não inicia e a mensagem não mostra a senha")
    void run_deveImpedirInicio_comSenhaForaDaPolitica(String senha, CapturedOutput saida) {
        Throwable erro = catchThrowable(() -> Inicializacao.iniciar(demoLigada("DEMO_SENHA", senha)));

        assertThat(erro).isNotNull();
        assertThat(Inicializacao.mensagens(erro)).doesNotContain(senha);
        assertThat(saida.getAll()).doesNotContain(senha);
    }

    @Test
    @DisplayName("RS-29: com DEMO_ATIVA=true e SMTP configurado, fora do perfil dev, o backend inicia e carrega a demonstração")
    void run_deveCarregar_comSmtpForaDoPerfilDev(CapturedOutput saida) {
        // ADR-041: contas em example.com, cujo envio é descartado; a trava da PL-13 saiu
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(demoLigada("SMTP_HOST", "smtp.exemplo.com",
                "SMTP_USER", "envio@exemplo.com", "SMTP_PASSWORD", "segredo-ficticio-de-teste"))) {
            assertThat(contar(app.getBean(JdbcTemplate.class), "SELECT COUNT(*) FROM organizacao")).isPositive();
        }
        assertThat(saida.getAll()).doesNotContain(DEMO_SENHA, "segredo-ficticio-de-teste");
    }

    @Test
    @DisplayName("RS-29: as contas de demonstração usam o domínio reservado example.com")
    void run_deveUsarODominioReservado() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(demoLigada())) {
            List<String> emails = app.getBean(JdbcTemplate.class)
                    .queryForList("SELECT email FROM usuario WHERE email <> ?", String.class, ADMIN_EMAIL);
            assertThat(emails).isNotEmpty().allSatisfy(email -> assertThat(email).endsWith("@example.com"));
        }
    }

    @Test
    @DisplayName("RS-29: com DEMO_ATIVA=true e sem SMTP, o backend inicia")
    void run_deveIniciar_semSmtp() {
        try (ConfigurableApplicationContext app = Inicializacao.iniciar(demoLigada("SMTP_HOST", ""))) {
            assertThat(contar(app.getBean(JdbcTemplate.class), "SELECT COUNT(*) FROM organizacao")).isPositive();
        }
    }
}
