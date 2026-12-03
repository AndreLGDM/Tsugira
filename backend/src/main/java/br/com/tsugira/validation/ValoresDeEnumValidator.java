package br.com.tsugira.validation;

import java.util.Arrays;
import java.util.Collection;
import java.util.Set;
import java.util.stream.Collectors;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

/** Coleção vazia ou nula é válida: quem a recusa é o @NotEmpty, com a mensagem dele. */
public class ValoresDeEnumValidator implements ConstraintValidator<ValorDeEnum, Collection<String>> {

    private Set<String> nomes;

    @Override
    public void initialize(ValorDeEnum anotacao) {
        nomes = Arrays.stream(anotacao.value().getEnumConstants()).map(Enum::name).collect(Collectors.toSet());
    }

    @Override
    public boolean isValid(Collection<String> valores, ConstraintValidatorContext context) {
        return valores == null || valores.stream().allMatch(valor -> valor != null && nomes.contains(valor));
    }
}
