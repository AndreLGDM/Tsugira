package br.com.tsugira.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.Uf;
import br.com.tsugira.repository.TermoDaBusca;

/**
 * O dicionário da busca (RF-15 / CA-16 e CA-17, ADR-044): lido de busca/sinonimos.txt uma só vez, no construtor. A
 * mensagem de erro de leitura traz o número da linha e nunca o conteúdo dela (RS-33).
 */
@Component
public class SinonimosDaBusca {

    private static final int TETO_DE_TERMOS = 5;
    private static final int LETRAS_PARA_COMECO = 3;
    private static final Set<String> SIGLAS = Arrays.stream(Uf.values())
            .map(uf -> uf.name().toLowerCase(Locale.ROOT)).collect(Collectors.toSet());

    /** Um termo do dicionário, como chaves de comparação; leva a um público ou a uma categoria (chave do nome). */
    private record Sinonimo(List<String> chaves, PublicoPrioritario publico, String categoria) {
    }

    /** Palavra (ou expressão) do texto digitado, já com a chave de cada palavra. */
    private record Digitado(String palavra, List<String> chaves) {
        boolean ehExpressao() {
            return chaves.size() > 1;
        }
    }

    private final List<Sinonimo> sinonimos = new ArrayList<>();
    private final Set<String> ligacao = new HashSet<>();

    public SinonimosDaBusca() {
        this("busca/sinonimos.txt");
    }

    // ADR-044: o caminho do dicionário no classpath, para o teste do arquivo fora do formato
    SinonimosDaBusca(String recurso) {
        List<String> linhas;
        try (InputStream entrada = SinonimosDaBusca.class.getClassLoader().getResourceAsStream(recurso)) {
            if (entrada == null) {
                throw new IllegalStateException("Dicionário da busca não encontrado no classpath.");
            }
            linhas = new String(entrada.readAllBytes(), StandardCharsets.UTF_8).lines().toList();
        } catch (IOException erro) {
            throw new IllegalStateException("Dicionário da busca ilegível.");
        }
        for (int i = 0; i < linhas.size(); i++) {
            String linha = linhas.get(i).strip();
            if (!linha.isEmpty() && !linha.startsWith("#")) {
                carregar(linha, i + 1);
            }
        }
    }

    private void carregar(String linha, int numero) {
        int igual = linha.indexOf('=');
        String[] cabeca = igual < 0 ? new String[0] : linha.substring(0, igual).strip().split("\\s+");
        String[] termos = igual < 0 ? new String[0] : linha.substring(igual + 1).split(",", -1);
        boolean valida = cabeca.length > 0 && Arrays.stream(termos).noneMatch(t -> t.isBlank());
        String tipo = cabeca.length > 0 ? cabeca[0] : "";
        if (!valida || !(tipo.equals("LIGACAO") ? cabeca.length == 1
                : (tipo.equals("PUBLICO") || tipo.equals("CATEGORIA")) && cabeca.length == 2)) {
            throw new IllegalStateException("Dicionário da busca fora do formato na linha " + numero + ".");
        }
        PublicoPrioritario publico = null;
        if (tipo.equals("PUBLICO")) {
            publico = Arrays.stream(PublicoPrioritario.values()).filter(p -> p.name().equals(cabeca[1])).findFirst()
                    .orElseThrow(() -> new IllegalStateException(
                            "Dicionário da busca com código de público inexistente na linha " + numero + "."));
        }
        for (String termo : termos) {
            List<String> chaves = chavesDe(termo);
            if (tipo.equals("LIGACAO")) {
                if (chaves.size() != 1) {
                    throw new IllegalStateException("Dicionário da busca fora do formato na linha " + numero + ".");
                }
                ligacao.add(chaves.get(0));
            } else {
                sinonimos.add(new Sinonimo(chaves, publico,
                        publico == null ? TextoNormalizado.chaveDeComparacao(cabeca[1]) : null));
            }
        }
    }

    private static List<String> chavesDe(String texto) {
        return TextoNormalizado.palavras(texto).stream().map(TextoNormalizado::chaveDeComparacao).toList();
    }

    /** Passos 3 a 5 do RS-16 sobre o texto já aparado e conferido; de zero a 5 termos. */
    public List<TermoDaBusca> termos(String texto, List<Categoria> categorias) {
        List<Digitado> digitados = agrupar(TextoNormalizado.palavras(texto));
        if (digitados.size() > 1) {
            digitados.removeIf(d -> !d.ehExpressao() && ligacao.contains(d.chaves().get(0)));
        }
        if (digitados.stream().anyMatch(d -> d.ehExpressao() || !SIGLAS.contains(d.chaves().get(0)))) {
            digitados.removeIf(d -> !d.ehExpressao() && SIGLAS.contains(d.chaves().get(0)));
        }
        return digitados.stream().limit(TETO_DE_TERMOS).map(d -> termo(d, categorias)).toList();
    }

    // a expressão mais longa do dicionário ganha, da esquerda para a direita; o resto fica palavra a palavra
    private List<Digitado> agrupar(List<String> palavras) {
        List<String> chaves = palavras.stream().map(TextoNormalizado::chaveDeComparacao).toList();
        List<Digitado> digitados = new ArrayList<>();
        for (int i = 0; i < palavras.size();) {
            int tamanho = 1;
            for (Sinonimo s : sinonimos) {
                int n = s.chaves().size();
                if (n > tamanho && i + n <= chaves.size() && chaves.subList(i, i + n).equals(s.chaves())) {
                    tamanho = n;
                }
            }
            digitados.add(new Digitado(String.join(" ", palavras.subList(i, i + tamanho)),
                    chaves.subList(i, i + tamanho)));
            i += tamanho;
        }
        return digitados;
    }

    private TermoDaBusca termo(Digitado digitado, List<Categoria> categorias) {
        Set<PublicoPrioritario> publicos = new HashSet<>();
        Set<Long> categoriaIds = new LinkedHashSet<>();
        for (Sinonimo s : sinonimos) {
            if (!casa(digitado, s)) {
                continue;
            }
            if (s.publico() != null) {
                publicos.add(s.publico());
            } else {
                categorias.stream().filter(c -> TextoNormalizado.chaveDeComparacao(c.getNome()).equals(s.categoria()))
                        .forEach(c -> categoriaIds.add(c.getId()));
            }
        }
        return new TermoDaBusca(digitado.palavra(), publicos, categoriaIds);
    }

    // expressão: só inteira; uma palavra: pelo começo com 3 letras ou mais, senão só igual
    private static boolean casa(Digitado digitado, Sinonimo sinonimo) {
        if (digitado.ehExpressao() || sinonimo.chaves().size() != digitado.chaves().size()) {
            return digitado.chaves().equals(sinonimo.chaves());
        }
        String chave = digitado.chaves().get(0);
        String termo = sinonimo.chaves().get(0);
        return chave.length() >= LETRAS_PARA_COMECO ? termo.startsWith(chave) : termo.equals(chave);
    }
}
