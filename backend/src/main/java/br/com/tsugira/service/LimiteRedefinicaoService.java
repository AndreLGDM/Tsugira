package br.com.tsugira.service;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import br.com.tsugira.exception.MuitasTentativasException;
import br.com.tsugira.model.Usuario;

/**
 * Limite de pedidos de redefinição por e-mail, na memória (RS-38, ADR-040): sem IP, para não bloquear quem divide a rede.
 * Tabela fixa de contadores, indexada pelo hash do e-mail com sal secreto: sem despejo, inundar e-mails não apaga o
 * limite de ninguém; dois e-mails no mesmo contador só deixam o limite mais rígido, e o sal impede escolher a colisão.
 * shortcut: o contador some ao reiniciar e não é compartilhado entre instâncias; passar para o banco se o backend rodar em mais de uma.
 */
@Service
public class LimiteRedefinicaoService {

    private static final Logger LOG = LoggerFactory.getLogger(LimiteRedefinicaoService.class);

    static final int TAMANHO_MAXIMO_DO_EMAIL = 254;
    private static final int MAXIMO_DE_PEDIDOS_POR_EMAIL = 3;
    private static final Duration JANELA_DE_PEDIDOS = Duration.ofMinutes(60);
    private static final int CONTADORES = 1 << 16;

    private final Instant[] inicios = new Instant[CONTADORES];
    private final int[] pedidos = new int[CONTADORES];
    private final byte[] sal = new byte[32];
    private final Clock clock;

    public LimiteRedefinicaoService(Clock clock) {
        this.clock = clock;
        new SecureRandom().nextBytes(sal);
    }

    public synchronized void registrarPedido(String email) {
        String chave = Usuario.normalizarEmail(email);
        if (chave.length() > TAMANHO_MAXIMO_DO_EMAIL) {
            return;
        }
        int i = contador(chave);
        Instant agora = clock.instant();
        if (inicios[i] == null || !agora.isBefore(inicios[i].plus(JANELA_DE_PEDIDOS))) {
            inicios[i] = agora;
            pedidos[i] = 1;
            return;
        }
        if (pedidos[i] >= MAXIMO_DE_PEDIDOS_POR_EMAIL) {
            // RS-33: nem e-mail nem IP no log
            LOG.warn("Pedido de redefinição de senha recusado pelo limite por e-mail");
            throw new MuitasTentativasException("Muitos pedidos. Aguarde até 1 hora e tente de novo.");
        }
        pedidos[i]++;
    }

    private int contador(String chave) {
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            sha.update(sal);
            byte[] resumo = sha.digest(chave.getBytes(StandardCharsets.UTF_8));
            return ByteBuffer.wrap(resumo).getInt() & (CONTADORES - 1);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponível", e); // toda JVM tem SHA-256
        }
    }
}
