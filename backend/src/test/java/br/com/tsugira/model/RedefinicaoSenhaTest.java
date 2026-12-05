package br.com.tsugira.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** RedefinicaoSenha.hashDe: só o hash do token vai para o banco (RS-37). */
class RedefinicaoSenhaTest {

    @Test
    @DisplayName("RS-37: hashDe devolve o SHA-256 do token em hexadecimal, com 64 posições")
    void hashDe_deveDevolverOSha256EmHexadecimal() throws Exception {
        String token = "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789-_AbCdE";
        String esperado = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));

        assertThat(RedefinicaoSenha.hashDe(token)).isEqualToIgnoringCase(esperado).hasSize(64);
        assertThat(RedefinicaoSenha.hashDe(token)).isEqualTo(RedefinicaoSenha.hashDe(token)).doesNotContain(token);
    }
}
