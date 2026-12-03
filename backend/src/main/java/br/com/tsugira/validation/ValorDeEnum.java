package br.com.tsugira.validation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

/** O texto precisa ser o nome de um valor da enumeração; nulo também é recusado (campo obrigatório, RS-16). */
@Documented
@Constraint(validatedBy = { ValorDeEnumValidator.class, ValoresDeEnumValidator.class })
@Target({ ElementType.FIELD, ElementType.PARAMETER })
@Retention(RetentionPolicy.RUNTIME)
public @interface ValorDeEnum {

    Class<? extends Enum<?>> value();

    String message() default "Escolha uma das opções da lista.";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
