package br.com.tsugira.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import br.com.tsugira.exception.CampoInvalidoException;

/**
 * Normalização e chaves de comparação dos textos (RS-16), num lugar só. Sem estado; a normalização é um laço por
 * code points, em tempo linear, sem expressão regular sobre o texto do cliente. Só a chave de comparação usa uma,
 * constante (\p{M}), sobre o texto já decomposto.
 */
final class TextoNormalizado {

    private static final Pattern MARCAS = Pattern.compile("\\p{M}");
    private static final String SINAIS = ",.;:!?\"()";

    private TextoNormalizado() {
    }

    /**
     * Os três passos do RS-16, nesta ordem: espaços do Unicode viram U+0020; controle, formato e a lista fechada de
     * invisíveis saem; pontas aparadas e espaços seguidos reduzidos a um. Não valida: vazio, tamanho e letra são de
     * quem chama.
     */
    static String normalizar(String texto) {
        StringBuilder normalizado = new StringBuilder(texto.length());
        boolean espacoPendente = false;
        for (int i = 0; i < texto.length();) {
            int cp = texto.codePointAt(i);
            i += Character.charCount(cp);
            if (ehEspaco(cp)) {
                espacoPendente = normalizado.length() > 0;
            } else if (!ehInvisivel(cp)) {
                if (espacoPendente) {
                    normalizado.append(' ');
                    espacoPendente = false;
                }
                normalizado.appendCodePoint(cp);
            }
        }
        return normalizado.toString();
    }

    /** Só o passo 2, para a descrição: tabulação, quebras de linha e espaços ficam como vieram. */
    static String semInvisiveis(String texto) {
        StringBuilder limpo = new StringBuilder(texto.length());
        texto.codePoints().filter(cp -> ehEspaco(cp) || !ehInvisivel(cp)).forEach(limpo::appendCodePoint);
        return limpo.toString();
    }

    // RS-50, RS-51: o motivo do ADMIN vale no valor bruto, sem aparar; mais de 500 o DTO já recusou.
    static String motivoDoAdmin(String motivo) {
        if (motivo == null || normalizar(motivo).isEmpty()) {
            throw new CampoInvalidoException("motivo", "Informe o motivo.");
        }
        if (motivo.length() < 10 || motivo.length() > 500) {
            throw new CampoInvalidoException("motivo", "O motivo deve ter de 10 a 500 caracteres.");
        }
        return motivo;
    }

    /** Palavras da busca (RS-16, passo 3): espaços e nove sinais separam; o resto fica como foi digitado. Linear. */
    static List<String> palavras(String texto) {
        List<String> palavras = new ArrayList<>();
        StringBuilder atual = new StringBuilder();
        for (int i = 0; i < texto.length();) {
            int cp = texto.codePointAt(i);
            i += Character.charCount(cp);
            if (ehEspaco(cp) || SINAIS.indexOf(cp) >= 0) {
                if (atual.length() > 0) {
                    palavras.add(atual.toString());
                    atual.setLength(0);
                }
            } else {
                atual.appendCodePoint(cp);
            }
        }
        if (atual.length() > 0) {
            palavras.add(atual.toString());
        }
        return palavras;
    }

    /** Chave de unicidade da categoria (RF-09 / CA-19): sem acento, em minúsculas e só com letras. */
    static String chaveDeCategoria(String texto) {
        return chave(texto, false);
    }

    /** Como a da categoria, mas mantém os dígitos decimais: "Turma 1" e "Turma 2" são chaves diferentes. */
    static String chaveDeComparacao(String texto) {
        return chave(texto, true);
    }

    private static String chave(String texto, boolean comDigitos) {
        String semMarcas = MARCAS.matcher(Normalizer.normalize(texto, Normalizer.Form.NFD)).replaceAll("");
        StringBuilder chave = new StringBuilder(semMarcas.length());
        semMarcas.toLowerCase(Locale.ROOT).codePoints()
                .filter(cp -> !ehInvisivel(cp) && (Character.isLetter(cp)
                        || (comDigitos && Character.getType(cp) == Character.DECIMAL_DIGIT_NUMBER)))
                .forEach(chave::appendCodePoint);
        return chave.toString();
    }

    // passo 1 da tabela do RS-16: U+0020, tabulação e quebras (U+0009 a U+000D, U+0085) e os espaços do Unicode
    private static boolean ehEspaco(int cp) {
        return cp == ' ' || (cp >= 0x09 && cp <= 0x0D) || cp == 0x85 || cp == 0xA0 || cp == 0x1680
                || (cp >= 0x2000 && cp <= 0x200A) || cp == 0x2028 || cp == 0x2029 || cp == 0x202F || cp == 0x205F
                || cp == 0x3000;
    }

    // passo 2: categorias Cc e Cf, mais os sem desenho que o Unicode não classifica assim (lista fechada do RS-16)
    private static boolean ehInvisivel(int cp) {
        int tipo = Character.getType(cp);
        return tipo == Character.CONTROL || tipo == Character.FORMAT || cp == 0x34F || cp == 0x115F || cp == 0x1160
                || cp == 0x17B4 || cp == 0x17B5 || (cp >= 0x180B && cp <= 0x180D) || cp == 0x180F || cp == 0x2800
                || cp == 0x3164 || cp == 0xFFA0 || (cp >= 0xFE00 && cp <= 0xFE0F) || (cp >= 0xE0100 && cp <= 0xE01EF);
    }
}
