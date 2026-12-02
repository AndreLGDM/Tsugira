package br.com.tsugira.validation;

import java.nio.charset.StandardCharsets;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SenhaValidaValidator implements ConstraintValidator<SenhaValida, String> {

    @Override
    public boolean isValid(String senha, ConstraintValidatorContext context) {
        if (senha == null || senha.codePointCount(0, senha.length()) < 8) {
            return recusar(context, "A senha deve ter pelo menos 8 caracteres.");
        }
        // o BCrypt só lê 72 bytes (ADR-022)
        if (senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            return recusar(context, "A senha é longa demais. Use uma senha menor.");
        }
        if (senha.chars().noneMatch(Character::isLetter) || senha.chars().noneMatch(Character::isDigit)) {
            return recusar(context, "A senha deve ter pelo menos uma letra e um número.");
        }
        return true;
    }

    private static boolean recusar(ConstraintValidatorContext context, String mensagem) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(mensagem).addConstraintViolation();
        return false;
    }
}
