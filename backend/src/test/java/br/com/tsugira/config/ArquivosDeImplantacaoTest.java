package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.FileSystems;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.PathMatcher;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Arquivos de implantação lidos como texto (publicação de teste): os outros testes rodam com o
 * application.properties de teste, e a imagem não é construída aqui (o CI confere a imagem, RS-53).
 * O Maven roda os testes na pasta backend/.
 */
class ArquivosDeImplantacaoTest {

    private static final List<String> SEGREDOS = List.of("JWT_SECRET", "DB_PASSWORD", "SMTP_PASSWORD", "ADMIN_SENHA", "DEMO_SENHA");

    private static List<String> linhas(String caminho) throws IOException {
        Path arquivo = Path.of(caminho);
        assertThat(arquivo).as("o arquivo %s deveria existir", caminho).exists();
        return Files.readAllLines(arquivo, StandardCharsets.UTF_8).stream()
                .map(String::trim)
                .filter(linha -> !linha.isEmpty() && !linha.startsWith("#"))
                .toList();
    }

    private static List<String> instrucoes(List<String> linhas, String instrucao) {
        return linhas.stream().filter(linha -> linha.toUpperCase(Locale.ROOT).startsWith(instrucao + " ")).toList();
    }

    @Test
    @DisplayName("RS-24: o application.properties de produção fixa server.forward-headers-strategy=none")
    void applicationProperties_deveFixarEstrategiaNone() throws IOException {
        assertThat(linhas("src/main/resources/application.properties")).contains("server.forward-headers-strategy=none");
    }

    @Test
    @DisplayName("RS-33: o application.properties de produção silencia o registrador de erros do JDBC do Hibernate")
    void applicationProperties_deveSilenciarErroDoJdbc() throws IOException {
        assertThat(linhas("src/main/resources/application.properties")).contains("logging.level.org.hibernate.orm.jdbc.error=OFF");
    }

    @Test
    @DisplayName("RS-24: o application.properties dos testes repete server.forward-headers-strategy=none")
    void applicationPropertiesDeTeste_deveRepetirEstrategiaNone() throws IOException {
        assertThat(linhas("src/test/resources/application.properties")).contains("server.forward-headers-strategy=none");
    }

    @Test
    @DisplayName("RS-09, ADR-023: o application.properties de produção desliga o contrato OpenAPI, o Swagger e o open-in-view")
    void applicationProperties_deveDesligarContratoSwaggerEOpenInView() throws IOException {
        assertThat(linhas("src/main/resources/application.properties"))
                .contains("springdoc.api-docs.enabled=false", "springdoc.swagger-ui.enabled=false", "spring.jpa.open-in-view=false");
    }

    @Test
    @DisplayName("RS-09, ADR-023: o application.properties dos testes repete o contrato, o Swagger e o open-in-view desligados")
    void applicationPropertiesDeTeste_deveRepetirContratoSwaggerEOpenInViewDesligados() throws IOException {
        assertThat(linhas("src/test/resources/application.properties"))
                .contains("springdoc.api-docs.enabled=false", "springdoc.swagger-ui.enabled=false", "spring.jpa.open-in-view=false");
    }

    @Test
    @DisplayName("ADR-023: o application-dev.properties liga o contrato OpenAPI e o Swagger")
    void applicationPropertiesDev_deveLigarContratoESwagger() throws IOException {
        assertThat(linhas("src/main/resources/application-dev.properties"))
                .contains("springdoc.api-docs.enabled=true", "springdoc.swagger-ui.enabled=true");
    }

    @Test
    @DisplayName("RS-53: o Dockerfile tem dois estágios, versão fixa nas imagens de base e usuário sem privilégio")
    void dockerfile_deveTerDoisEstagiosVersaoFixaEUsuarioSemPrivilegio() throws IOException {
        List<String> linhas = linhas("Dockerfile");

        List<String> froms = instrucoes(linhas, "FROM");
        assertThat(froms).as("dois estágios").hasSize(2);
        // versão completa na etiqueta (com ponto, como 21.0.5 ou 3.9.9), ou resumo sha256; nunca latest nem só o número principal
        Pattern versaoCompleta = Pattern.compile(":[^\\s/@]*\\d+\\.\\d+[^\\s/@]*(\\s|$)|@sha256:[0-9a-f]{64}");
        for (String from : froms) {
            String imagem = from.split("\\s+")[1];
            assertThat(imagem.toLowerCase(Locale.ROOT)).as(from).doesNotContain("latest");
            assertThat(versaoCompleta.matcher(imagem + " ").find()).as("versão completa em %s", from).isTrue();
        }

        List<String> users = instrucoes(linhas, "USER");
        assertThat(users).as("a imagem define um usuário").isNotEmpty();
        String usuario = users.get(users.size() - 1).split("\\s+")[1].split(":")[0];
        assertThat(usuario).isNotIn("root", "0");

        for (String linha : linhas) {
            String maiusculas = linha.toUpperCase(Locale.ROOT);
            if (maiusculas.startsWith("ARG ") || maiusculas.startsWith("ENV ")) {
                for (String segredo : SEGREDOS) {
                    assertThat(linha).as("ARG ou ENV com segredo").doesNotContain(segredo);
                }
            }
            assertThat(linha.toLowerCase(Locale.ROOT).replace("_", ".").replace(" ", ""))
                    .as("nenhuma linha ativa o perfil dev").doesNotContain("profiles.active=dev");
        }
    }

    @Test
    @DisplayName("RS-53: o .dockerignore exclui .env, target e .git")
    void dockerignore_deveExcluirEnvTargetEGit() throws IOException {
        List<PathMatcher> padroes = linhas(".dockerignore").stream()
                .map(linha -> linha.replaceAll("/+$", ""))
                .map(linha -> FileSystems.getDefault().getPathMatcher("glob:" + linha))
                .toList();

        for (String excluido : List.of(".env", ".env.local", ".env.producao", "target", ".git")) {
            assertThat(padroes.stream().anyMatch(padrao -> padrao.matches(Path.of(excluido))))
                    .as("%s deveria ficar fora do contexto de build", excluido).isTrue();
        }
    }
}
