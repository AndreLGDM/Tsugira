package br.com.tsugira.validation;

import java.text.Normalizer;
import java.util.regex.Pattern;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SenhaValidaValidator implements ConstraintValidator<SenhaValida, String> {

    private static final Pattern ESPACO = Pattern.compile("\\p{IsWhite_Space}");
    private static final int MAXIMO = 72; // o BCrypt só lê 72 bytes (ADR-022)

    /** RS-02, ADR-013: caracteres, mínimo, máximo e composição, nesta ordem; recusa com uma mensagem só. */
    @Override
    public boolean isValid(String senha, ConstraintValidatorContext context) {
        if (senha == null) {
            return recusar(context, "A senha deve ter pelo menos 8 caracteres.");
        }
        String aviso = mensagemDeCaractere(senha);
        if (aviso != null) {
            return recusar(context, aviso);
        }
        // daqui em diante todo caractere é ASCII: length() conta caracteres e bytes
        if (senha.length() < 8) {
            return recusar(context, "A senha deve ter pelo menos 8 caracteres.");
        }
        if (senha.length() > MAXIMO) {
            return recusar(context, "A senha pode ter até 72 caracteres.");
        }
        boolean maiuscula = senha.chars().anyMatch(c -> c >= 'A' && c <= 'Z');
        boolean minuscula = senha.chars().anyMatch(c -> c >= 'a' && c <= 'z');
        boolean numero = senha.chars().anyMatch(c -> c >= '0' && c <= '9');
        boolean simbolo = senha.chars().anyMatch(c -> !Character.isLetterOrDigit(c));
        if (!(maiuscula && minuscula && numero && simbolo)) {
            return recusar(context,
                    "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.");
        }
        return true;
    }

    /** RS-03: a senha existente só confere o conjunto de caracteres e o máximo; tamanho mínimo e composição, não. */
    public static boolean conferivel(String senha) {
        return senha != null && senha.length() <= MAXIMO && senha.chars().allMatch(SenhaValidaValidator::noConjunto);
    }

    private static boolean noConjunto(int c) {
        return c >= '!' && c <= '~';
    }

    /** A mensagem do primeiro tipo de caractere fora do conjunto, ou null se todos estão dentro. */
    private static String mensagemDeCaractere(String senha) {
        boolean espaco = false;
        boolean acento = false;
        boolean outro = false;
        for (int i = 0; i < senha.length(); ) {
            int c = senha.codePointAt(i);
            i += Character.charCount(c);
            if (noConjunto(c)) {
                continue;
            }
            String texto = new String(Character.toChars(c));
            if (ESPACO.matcher(texto).matches()) {
                espaco = true;
            } else if (Character.isLetter(c) && Normalizer.normalize(texto, Normalizer.Form.NFD).charAt(0) < 128) {
                // letra fora do ASCII cuja forma decomposta começa por letra ASCII: á, ç, ñ (º e € não)
                acento = true;
            } else {
                outro = true;
            }
        }
        if (outro) {
            return "Use só letras sem acento, números e símbolos do teclado.";
        }
        if (espaco && acento) {
            return "A senha não pode ter espaços nem acentos.";
        }
        if (espaco) {
            return "A senha não pode ter espaços.";
        }
        return acento ? "A senha não pode ter acentos." : null;
    }

    private static boolean recusar(ConstraintValidatorContext context, String mensagem) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(mensagem).addConstraintViolation();
        return false;
    }
}
