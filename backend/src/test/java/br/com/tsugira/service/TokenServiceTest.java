package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseCookie;

import br.com.tsugira.TesteDeIntegracao;

/**
 * O TokenService é testado no contexto do Spring porque a chave vem do ambiente (JWT_SECRET,
 * gerada por execução) e o relógio é o injetado; não usa o banco.
 */
class TokenServiceTest extends TesteDeIntegracao {

    @Autowired
    private TokenService tokenService;

    @SuppressWarnings("unchecked")
    private static Map<String, Object> parteDoJwt(String jwt, int indice) {
        byte[] decodificado = Base64.getUrlDecoder().decode(jwt.split("\\.")[indice]);
        return JSON.readValue(new String(decodificado, StandardCharsets.UTF_8), Map.class);
    }

    @Test
    @DisplayName("RS-05: o token leva só sub, iat e exp, vale 30 minutos e é assinado em HS256 com a chave do ambiente")
    void emitirCookie_deveGerarJwtMinimo_assinadoEmHs256() throws Exception {
        long agora = relogio.instant().getEpochSecond();

        String jwt = tokenService.emitirCookie(42L).getValue();

        Map<String, Object> cabecalho = parteDoJwt(jwt, 0);
        Map<String, Object> claims = parteDoJwt(jwt, 1);
        assertThat(cabecalho.get("alg")).isEqualTo("HS256");
        assertThat(claims.keySet()).containsExactlyInAnyOrder("sub", "iat", "exp");
        assertThat(claims.get("sub")).isEqualTo("42");
        assertThat(((Number) claims.get("iat")).longValue()).isEqualTo(agora);
        assertThat(((Number) claims.get("exp")).longValue() - ((Number) claims.get("iat")).longValue()).isEqualTo(1800);

        String[] partes = jwt.split("\\.");
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(chaveJwtEmBytes(), "HmacSHA256"));
        String assinaturaEsperada = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(mac.doFinal((partes[0] + "." + partes[1]).getBytes(StandardCharsets.US_ASCII)));
        assertThat(partes[2]).isEqualTo(assinaturaEsperada);
    }

    @Test
    @DisplayName("RS-07: o cookie de sessão é tsugira_sessao, HttpOnly, Secure, SameSite=Strict, Path=/api e Max-Age=1800")
    void emitirCookie_deveTerAtributosDeSeguranca() {
        ResponseCookie cookie = tokenService.emitirCookie(42L);

        assertThat(cookie.getName()).isEqualTo("tsugira_sessao");
        assertThat(cookie.isHttpOnly()).isTrue();
        assertThat(cookie.isSecure()).isTrue();
        assertThat(cookie.getSameSite()).isEqualTo("Strict");
        assertThat(cookie.getPath()).isEqualTo("/api");
        assertThat(cookie.getMaxAge()).isEqualTo(Duration.ofSeconds(1800));
    }

    @Test
    @DisplayName("RS-07: o cookie de encerramento é o mesmo cookie, vazio e com Max-Age=0")
    void cookieDeEncerramento_deveApagarOCookieDeSessao() {
        ResponseCookie cookie = tokenService.cookieDeEncerramento();

        assertThat(cookie.getName()).isEqualTo("tsugira_sessao");
        assertThat(cookie.getValue()).isEmpty();
        assertThat(cookie.getMaxAge()).isEqualTo(Duration.ZERO);
        assertThat(cookie.getPath()).isEqualTo("/api");
        assertThat(cookie.isHttpOnly()).isTrue();
        assertThat(cookie.isSecure()).isTrue();
        assertThat(cookie.getSameSite()).isEqualTo("Strict");
    }
}
