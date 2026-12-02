package br.com.ponte.config;

import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.web.util.matcher.RequestMatcher;

import br.com.ponte.service.TokenService;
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
        if (operacoesPublicas.matches(request) || request.getCookies() == null) {
            return null;
        }
        for (Cookie cookie : request.getCookies()) {
            if (TokenService.COOKIE_DE_SESSAO.equals(cookie.getName()) && !cookie.getValue().isBlank()) {
                return cookie.getValue();
            }
        }
        return null;
    }
}
