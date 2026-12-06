package br.com.tsugira.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * As migrações da cidade pela lista do IBGE lidas como texto (RS-57, ADR-045, er.md): a V5 só cria a tabela e insere
 * linhas de forma fixa, e a V5_2 só tem UPDATE em organizacao e oportunidade. O Maven roda os testes na pasta backend/.
 */
class MigracoesDaCidadeTest {

    private static final Path PASTA = Path.of("src", "main", "resources", "db", "migration");
    /** (código de 7 dígitos, 'UF', 'nome só com letras, espaço, hífen e apóstrofo dobrado'), com vírgula ou ponto e vírgula. */
    private static final Pattern LINHA_DE_VALORES =
            Pattern.compile("^\\(\\d{7}, '[A-Z]{2}', '(?:[\\p{L} -]|'')+'\\)[,;]$");

    /** As linhas do arquivo sem os comentários de linha inteira (--) e sem as vazias. */
    private static List<String> instrucoes(String arquivo) throws IOException {
        Path caminho = PASTA.resolve(arquivo);
        assertThat(caminho).as("a migração %s deveria existir", arquivo).exists();
        return Files.readAllLines(caminho, StandardCharsets.UTF_8).stream()
                .map(String::strip)
                .filter(linha -> !linha.isEmpty() && !linha.startsWith("--"))
                .toList();
    }

    @Test
    @DisplayName("RS-57: a migração da lista só cria a tabela e insere linhas de forma fixa")
    void migracaoDaLista_deveSoCriarATabelaEInserirLinhasDeFormaFixa() throws IOException {
        List<String> linhas = instrucoes("V5__municipios_do_ibge.sql");
        int fimDoCreate = linhas.indexOf(linhas.stream().filter(linha -> linha.startsWith(")")).findFirst().orElseThrow());
        List<String> estrutura = linhas.subList(0, fimDoCreate + 2);
        List<String> valores = linhas.subList(fimDoCreate + 2, linhas.size());
        // os nomes ("Alter do Chão", "Alterosa") são conferidos pela forma fixa, e não por palavra proibida
        String textoDaEstrutura = String.join("\n", estrutura).toUpperCase(Locale.ROOT);

        for (String proibida : List.of("LOAD DATA", "UPDATE", "DELETE", "DROP", "ALTER", "GRANT")) {
            assertThat(textoDaEstrutura).as("a V5 não pode ter %s", proibida).doesNotContain(proibida);
        }
        assertThat(estrutura.get(0)).isEqualTo("CREATE TABLE municipio (");
        assertThat(estrutura.get(estrutura.size() - 1)).isEqualTo("INSERT INTO municipio (codigo, uf, nome) VALUES");
        assertThat(textoDaEstrutura.split("CREATE TABLE", -1)).as("um único CREATE TABLE").hasSize(2);
        assertThat(textoDaEstrutura.split("INSERT INTO", -1)).as("um único INSERT").hasSize(2);
        assertThat(valores).as("depois do CREATE TABLE e do INSERT, só linhas de valores de forma fixa")
                .allSatisfy(linha -> assertThat(linha).matches(LINHA_DE_VALORES));
        assertThat(valores).hasSize(5571);
        assertThat(valores.get(valores.size() - 1)).endsWith(");");
        assertThat(valores.subList(0, valores.size() - 1)).allSatisfy(linha -> assertThat(linha).endsWith("),"));
    }

    @Test
    @DisplayName("RS-57: a reconciliação só tem UPDATE em organizacao e oportunidade")
    void reconciliacao_deveSoTerUpdateEmOrganizacaoEOportunidade() throws IOException {
        List<String> linhas = instrucoes("V5_2__reconciliacao_da_cidade.sql");
        String texto = String.join("\n", linhas).toLowerCase(Locale.ROOT);

        List<String> comandos = linhas.stream()
                .filter(linha -> Pattern.compile("^(update|insert|delete|create|alter|drop|grant|load|replace|truncate)\\b",
                        Pattern.CASE_INSENSITIVE).matcher(linha).find())
                .toList();
        assertThat(comandos).containsExactly("UPDATE organizacao o", "UPDATE oportunidade o");
        for (String proibido : List.of("editado_em", "editada_em", "versao", "decisao_organizacao", "insert", "delete",
                "create", "alter", "drop")) {
            assertThat(texto).as("a V5_2 não pode citar %s fora dos comentários", proibido).doesNotContain(proibido);
        }
        assertThat(texto).contains("codigo_ibge is null");
    }
}
