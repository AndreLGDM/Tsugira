package br.com.tsugira.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

import org.springframework.http.ResponseCookie;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class TokenService {

    public static final String COOKIE_DE_SESSAO = "tsugira_sessao";

    private static final Duration VALIDADE = Duration.ofMinutes(30);

    private final JwtEncoder jwtEncoder;
    private final Clock clock;

    public TokenService(JwtEncoder jwtEncoder, Clock clock) {
        this.jwtEncoder = jwtEncoder;
        this.clock = clock;
    }

    /** JWT só com sub, iat e exp (RS-05), no cookie de sessão (RS-07). */
    public ResponseCookie emitirCookie(Long usuarioId) {
        Instant agora = clock.instant().truncatedTo(ChronoUnit.SECONDS);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(String.valueOf(usuarioId))
                .issuedAt(agora)
                .expiresAt(agora.plus(VALIDADE))
                .build();
        String jwt = jwtEncoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
        return cookie(jwt, VALIDADE);
    }

    public ResponseCookie cookieDeEncerramento() {
        return cookie("", Duration.ZERO);
    }

    private static ResponseCookie cookie(String valor, Duration duracao) {
        return ResponseCookie.from(COOKIE_DE_SESSAO, valor)
                .httpOnly(true)
                .secure(true)
                .sameSite("Strict")
                .path("/api")
                .maxAge(duracao)
                .build();
    }
}
