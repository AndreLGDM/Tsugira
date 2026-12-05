package br.com.tsugira.validation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

/** CNPJ opcional do RS-52, numérico ou alfanumérico, com o dígito verificador conferido. */
@Documented
@Constraint(validatedBy = CnpjValidoValidator.class)
@Target({ ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT })
@Retention(RetentionPolicy.RUNTIME)
public @interface CnpjValido {

    String message() default "CNPJ inválido. Confira os números e as letras ou deixe o campo em branco.";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
