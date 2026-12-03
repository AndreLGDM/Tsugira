package br.com.tsugira.validation;

import java.net.URI;
import java.net.URISyntaxException;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class LinkValidoValidator implements ConstraintValidator<LinkValido, String> {

    private static final String HTTPS = "https://";
    private static final int MAXIMO = 255;

    /** RS-21, ADR-034: só o endereço completo com https://; o servidor não completa nem corrige. */
    @Override
    public boolean isValid(String link, ConstraintValidatorContext context) {
        if (link == null || link.isEmpty()) {
            return true;
        }
        if (link.startsWith("http://")) {
            return recusar(context, "Endereços com http:// não são aceitos. Use um que comece com https://.");
        }
        return enderecoCompleto(link) || recusar(context, "Digite um endereço válido, como https://exemplo.org.");
    }

    private static boolean enderecoCompleto(String link) {
        if (!link.startsWith(HTTPS) || link.length() > MAXIMO) {
            return false;
        }
        // LK-4: o URI aceitaria https://www.gov.br@site-falso.example; o navegador iria a site-falso.example
        String depoisDoEsquema = link.substring(HTTPS.length());
        int barra = depoisDoEsquema.indexOf('/');
        if ((barra < 0 ? depoisDoEsquema : depoisDoEsquema.substring(0, barra)).contains("@")) {
            return false;
        }
        try {
            // host nulo: sem nome de servidor, ou texto depois dele que não é porta (https://javascript:alert(1))
            return new URI(link).getHost() != null;
        } catch (URISyntaxException e) {
            return false; // espaço, caractere ilegal, https:// sem nada
        }
    }

    private static boolean recusar(ConstraintValidatorContext context, String mensagem) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(mensagem).addConstraintViolation();
        return false;
    }
}
