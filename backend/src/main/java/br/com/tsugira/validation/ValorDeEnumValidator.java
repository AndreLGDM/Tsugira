package br.com.tsugira.validation;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class ValorDeEnumValidator implements ConstraintValidator<ValorDeEnum, String> {

    private Set<String> nomes;

    @Override
    public void initialize(ValorDeEnum anotacao) {
        nomes = Arrays.stream(anotacao.value().getEnumConstants()).map(Enum::name).collect(Collectors.toSet());
    }

    @Override
    public boolean isValid(String valor, ConstraintValidatorContext context) {
        return valor != null && nomes.contains(valor);
    }
}
