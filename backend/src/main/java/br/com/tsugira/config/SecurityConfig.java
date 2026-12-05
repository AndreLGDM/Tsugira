package br.com.tsugira.config;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationProvider;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.util.WebUtils;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import br.com.tsugira.model.Perfil;
import br.com.tsugira.service.TokenService;
import br.com.tsugira.service.UsuarioDetailsService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12); // custo 12; o hash antigo (custo 10) continua válido, sem regravar (ADR-031)
    }

    /** RS-27: a chave vem só do ambiente, com 32 bytes ou mais; a mensagem cita a variável, nunca o valor. */
    @Bean
    public SecretKey chaveDoToken(@Value("${JWT_SECRET:}") String segredo) {
        // o padrão vazio só existe para a falha sair com o nome da variável; não é uma chave
        byte[] bytes = segredo.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException("A variável de ambiente JWT_SECRET está ausente ou tem menos de 32 bytes.");
        }
        return new SecretKeySpec(bytes, "HmacSHA256");
    }

    @Bean
    public JwtEncoder jwtEncoder(SecretKey chaveDoToken) {
        return NimbusJwtEncoder.withSecretKey(chaveDoToken).algorithm(MacAlgorithm.HS256).build();
    }

    @Bean
    public JwtDecoder jwtDecoder(SecretKey chaveDoToken) {
        // o validador de prazo padrão tolera 60 segundos (RS-05)
        return NimbusJwtDecoder.withSecretKey(chaveDoToken).macAlgorithm(MacAlgorithm.HS256).build();
    }

    /** O provedor padrão confere a senha; nunca uma comparação própria (RS-03). */
    @Bean
    public AuthenticationManager authenticationManager(UsuarioDetailsService usuarioDetailsService,
            PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provedor = new DaoAuthenticationProvider(usuarioDetailsService);
        provedor.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(provedor);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, UsuarioJwtConverter usuarioJwtConverter,
            JwtDecoder jwtDecoder, TokenService tokenService,
            @Value("${FRONTEND_ORIGEM}") String frontendOrigem,
            @Value("${springdoc.api-docs.enabled:false}") boolean contratoLigado,
            @Value("${springdoc.swagger-ui.enabled:false}") boolean swaggerLigado) throws Exception {
        // lista fechada do RS-09, uma vez, em pares (verbo, caminho): a mesma no permitAll e no resolvedor
        List<RequestMatcher> publicas = new ArrayList<>(List.of(
                PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/auth/login"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/auth/logout"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/auth/senha/vazamento"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/auth/senha/pedido"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/auth/senha/redefinicao"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/api/indicadores"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/usuarios"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/organizacoes"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/api/categorias"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/api/oportunidades"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/api/oportunidades/cidades"),
                PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/api/oportunidades/{id}")));
        if (contratoLigado) { // perfil dev (ADR-023, revisto em 2026-12-05); ausente vale desligado
            publicas.add(PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/v3/api-docs"));
        }
        if (swaggerLigado) { // perfil dev (ADR-023)
            publicas.add(PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/swagger-ui.html"));
            publicas.add(PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/swagger-ui/**"));
            publicas.add(PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/v3/api-docs/swagger-config"));
        }
        RequestMatcher operacoesPublicas = new OrRequestMatcher(publicas);

        // 401 de sessão inválida apaga o cookie (RS-07); sem cookie, não há o que apagar
        AuthenticationEntryPoint naoAutenticado = (request, response, erro) -> {
            if (WebUtils.getCookie(request, TokenService.COOKIE_DE_SESSAO) != null) {
                response.addHeader(HttpHeaders.SET_COOKIE, tokenService.cookieDeEncerramento().toString());
            }
            escrever(response, HttpStatus.UNAUTHORIZED, "Não autenticado", "Entre para continuar.");
        };
        AccessDeniedHandler acessoNegado = (request, response, erro) -> escrever(response, HttpStatus.FORBIDDEN,
                "Acesso negado", "Você não tem permissão para realizar esta operação.");

        JwtAuthenticationProvider provedorJwt = new JwtAuthenticationProvider(jwtDecoder);
        provedorJwt.setJwtAuthenticationConverter(usuarioJwtConverter);
        BearerTokenAuthenticationFilter filtroDoToken = new BearerTokenAuthenticationFilter(new ProviderManager(provedorJwt));
        filtroDoToken.setBearerTokenResolver(new CookieTokenResolver(operacoesPublicas));
        filtroDoToken.setAuthenticationEntryPoint(naoAutenticado);

        CorsConfiguration cors = new CorsConfiguration();
        cors.setAllowedOrigins(List.of(frontendOrigem)); // RS-24: uma origem, nunca *
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
        cors.setAllowedHeaders(List.of("Content-Type", "X-XSRF-TOKEN"));
        cors.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource fonteCors = new UrlBasedCorsConfigurationSource();
        fonteCors.registerCorsConfiguration("/api/**", cors);

        // RS-24: atrás do proxy o pedido chega em http (cabeçalhos encaminhados ignorados); o Secure não depende dele
        CookieCsrfTokenRepository repositorioCsrf = CookieCsrfTokenRepository.withHttpOnlyFalse();
        repositorioCsrf.setCookieCustomizer(cookie -> cookie.secure(true).sameSite("Strict"));
        http
                .csrf(csrf -> csrf.spa().csrfTokenRepository(repositorioCsrf)) // RS-08: ligado, sem rota dispensada
                .addFilterAfter(new CsrfCookieFilter(), CsrfFilter.class)
                .cors(c -> c.configurationSource(fonteCors))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .logout(logout -> logout.disable())
                .exceptionHandling(e -> e.authenticationEntryPoint(naoAutenticado).accessDeniedHandler(acessoNegado))
                .authorizeHttpRequests(a -> a
                        .requestMatchers(operacoesPublicas).permitAll()
                        // o perfil por rota entra com cada fatia; o que não está na lista exige sessão (RS-09)
                        .requestMatchers(HttpMethod.POST, "/api/usuarios/busca").hasAuthority(Perfil.ADMIN.name())
                        .requestMatchers(HttpMethod.PUT, "/api/usuarios/*/situacao").hasAuthority(Perfil.ADMIN.name())
                        // o ADMIN não exclui a conta pela API (RS-32): 403
                        .requestMatchers(HttpMethod.POST, "/api/usuarios/eu/exclusao")
                                .hasAnyAuthority(Perfil.CIDADAO.name(), Perfil.ORGANIZACAO.name())
                        .requestMatchers("/api/organizacoes/minha").hasAuthority(Perfil.ORGANIZACAO.name())
                        .requestMatchers(HttpMethod.GET, "/api/organizacoes").hasAuthority(Perfil.ADMIN.name())
                        .requestMatchers(HttpMethod.POST, "/api/organizacoes/*/aprovacao", "/api/organizacoes/*/rejeicao")
                                .hasAuthority(Perfil.ADMIN.name())
                        .requestMatchers("/api/organizacoes/*/decisoes", "/api/organizacoes/*/analise")
                                .hasAuthority(Perfil.ADMIN.name())
                        // sem a regra do /remocao, qualquer sessão removeria categoria; DELETE não tem método (405)
                        .requestMatchers(HttpMethod.POST, "/api/categorias", "/api/categorias/*/remocao")
                                .hasAuthority(Perfil.ADMIN.name())
                        .requestMatchers(HttpMethod.PUT, "/api/categorias/*").hasAuthority(Perfil.ADMIN.name())
                        .requestMatchers("/api/organizacoes/minha/oportunidades").hasAuthority(Perfil.ORGANIZACAO.name())
                        .requestMatchers(HttpMethod.POST, "/api/oportunidades").hasAuthority(Perfil.ORGANIZACAO.name())
                        .requestMatchers(HttpMethod.PUT, "/api/oportunidades/*").hasAuthority(Perfil.ORGANIZACAO.name())
                        // DELETE /api/oportunidades/{id} não tem regra nem método: com sessão, responde 405 (RS-50)
                        .requestMatchers(HttpMethod.POST, "/api/oportunidades/*/remocao")
                                .hasAnyAuthority(Perfil.ORGANIZACAO.name(), Perfil.ADMIN.name())
                        .requestMatchers(HttpMethod.POST, "/api/inscricoes").hasAuthority(Perfil.CIDADAO.name())
                        .requestMatchers(HttpMethod.GET, "/api/inscricoes/minhas").hasAuthority(Perfil.CIDADAO.name())
                        .requestMatchers(HttpMethod.PUT, "/api/inscricoes/*").hasAuthority(Perfil.CIDADAO.name())
                        .requestMatchers(HttpMethod.DELETE, "/api/inscricoes/*").hasAuthority(Perfil.CIDADAO.name())
                        .requestMatchers(HttpMethod.GET, "/api/inscricoes").hasAuthority(Perfil.ORGANIZACAO.name())
                        .requestMatchers(HttpMethod.PUT, "/api/inscricoes/*/status").hasAuthority(Perfil.ORGANIZACAO.name())
                        .anyRequest().authenticated())
                // O oauth2ResourceServer() não serve aqui: ele isenta de CSRF toda requisição em que o resolvedor
                // acha um token, e o token da sessão é um cookie. O filtro entra à mão, com a proteção intacta (RS-08).
                .addFilter(filtroDoToken);
        return http.build();
    }

    // RS-23: problem+json sem rastro; só textos fixos entram no corpo
    private static void escrever(HttpServletResponse response, HttpStatus status, String titulo, String detalhe)
            throws IOException {
        response.setStatus(status.value());
        response.setContentType("application/problem+json;charset=UTF-8");
        response.getWriter().write("{\"type\":\"about:blank\",\"title\":\"" + titulo + "\",\"status\":"
                + status.value() + ",\"detail\":\"" + detalhe + "\"}");
    }
}
