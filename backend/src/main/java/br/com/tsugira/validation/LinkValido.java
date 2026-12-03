package br.com.tsugira.validation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

/** Link do RS-21; as duas mensagens são escolhidas pelo validador. */
@Documented
@Constraint(validatedBy = LinkValidoValidator.class)
@Target({ ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT })
@Retention(RetentionPolicy.RUNTIME)
public @interface LinkValido {

    String message() default "Digite um endereço válido, como https://exemplo.org.";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
