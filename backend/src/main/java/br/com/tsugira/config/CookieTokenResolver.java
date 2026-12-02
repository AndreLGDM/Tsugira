package br.com.tsugira.config;

import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.util.WebUtils;

import br.com.tsugira.service.TokenService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

/** Só o cookie de sessão vale como token, nunca o cabeçalho Authorization (RS-07). */
public class CookieTokenResolver implements BearerTokenResolver {

    private final RequestMatcher operacoesPublicas;

    public CookieTokenResolver(RequestMatcher operacoesPublicas) {
        this.operacoesPublicas = operacoesPublicas;
    }

    @Override
    public String resolve(HttpServletRequest request) {
        // operação pública ignora a sessão, vencida ou não (ADR-016); compara verbo e caminho
        if (operacoesPublicas.matches(request)) {
            return null;
        }
        Cookie cookie = WebUtils.getCookie(request, TokenService.COOKIE_DE_SESSAO);
        return cookie != null && !cookie.getValue().isBlank() ? cookie.getValue() : null;
    }
}
