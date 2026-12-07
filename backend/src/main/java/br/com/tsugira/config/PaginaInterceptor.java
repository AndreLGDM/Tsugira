package br.com.tsugira.config;

import java.util.Arrays;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import br.com.tsugira.exception.CampoInvalidoException;

/**
 * RS-26: o teto de page num ponto só, para as seis listagens paginadas. 42 949 672 é Integer.MAX_VALUE dividido pelo
 * max-page-size (50): a maior página cujo deslocamento cabe no int da consulta. O que não é lido como int e a página
 * negativa seguem para o resolvedor do Spring Data.
 */
@Component
public class PaginaInterceptor implements HandlerInterceptor, WebMvcConfigurer {

    private static final int TETO = 42_949_672;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this);
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (handler instanceof HandlerMethod metodo
                && Arrays.stream(metodo.getMethodParameters()).anyMatch(p -> p.getParameterType() == Pageable.class)) {
            try {
                if (Integer.parseInt(request.getParameter("page")) > TETO) {
                    throw new CampoInvalidoException("page", "Valor inválido.");
                }
            } catch (NumberFormatException e) {
                // abc, vazio ou acima do int: segue para o resolvedor, que o trata
            }
        }
        return true;
    }
}
