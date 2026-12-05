package br.com.tsugira.validation;

import br.com.tsugira.model.Organizacao;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class CnpjValidoValidator implements ConstraintValidator<CnpjValido, String> {

    private static final int TETO_BRUTO = 30;

    /** RS-52: sem CNPJ passa; o teto bruto vem antes de qualquer conta (SG-10); o dígito é o módulo 11 do CNPJ alfanumérico. */
    @Override
    public boolean isValid(String cnpj, ConstraintValidatorContext context) {
        if (cnpj == null || cnpj.isBlank()) {
            return true;
        }
        if (cnpj.length() > TETO_BRUTO) {
            return false;
        }
        String normalizado = Organizacao.normalizarCnpj(cnpj);
        if (normalizado.length() != 14 || normalizado.chars().distinct().count() == 1) {
            return false;
        }
        for (int i = 0; i < 14; i++) {
            char c = normalizado.charAt(i);
            boolean numero = c >= '0' && c <= '9';
            // as duas últimas posições são os dígitos verificadores: só números
            if (!numero && !(i < 12 && c >= 'A' && c <= 'Z')) {
                return false;
            }
        }
        return digito(normalizado, 12) == normalizado.charAt(12) - '0' && digito(normalizado, 13) == normalizado.charAt(13) - '0';
    }

    // pesos de 2 a 9 da direita para a esquerda sobre as posições anteriores; cada posição vale o código ASCII menos 48
    private static int digito(String cnpj, int posicao) {
        int soma = 0;
        for (int i = posicao - 1, peso = 2; i >= 0; i--, peso = peso == 9 ? 2 : peso + 1) {
            soma += (cnpj.charAt(i) - 48) * peso;
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
