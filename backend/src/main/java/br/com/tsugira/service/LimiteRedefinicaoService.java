package br.com.tsugira.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import br.com.tsugira.exception.MuitasTentativasException;
import br.com.tsugira.model.Usuario;

/**
 * Limite de pedidos de redefinição por e-mail, na memória (RS-38, ADR-040): sem IP, para não bloquear quem divide a rede.
 * shortcut: o contador some ao reiniciar e não é compartilhado entre instâncias; passar para o banco se o backend rodar em mais de uma.
 */
@Service
public class LimiteRedefinicaoService {

    private static final Logger LOG = LoggerFactory.getLogger(LimiteRedefinicaoService.class);

    static final int TAMANHO_MAXIMO_DO_EMAIL = 254;
    private static final int MAXIMO_DE_PEDIDOS_POR_EMAIL = 3;
    private static final Duration JANELA_DE_PEDIDOS = Duration.ofMinutes(60);
    private static final int TETO_DE_ENTRADAS = 10_000;

    private static final class Janela {
        private final Instant inicio;
        private int pedidos = 1;

        private Janela(Instant inicio) {
            this.inicio = inicio;
        }

        private boolean vencida(Instant agora) {
            return !agora.isBefore(inicio.plus(JANELA_DE_PEDIDOS));
        }
    }

    private final Map<String, Janela> janelas = new HashMap<>();
    private final Clock clock;

    public LimiteRedefinicaoService(Clock clock) {
        this.clock = clock;
    }

    public synchronized void registrarPedido(String email) {
        String chave = Usuario.normalizarEmail(email);
        if (chave.length() > TAMANHO_MAXIMO_DO_EMAIL) {
            return;
        }
        Instant agora = clock.instant();
        Janela janela = janelas.get(chave);
        if (janela == null || janela.vencida(agora)) {
            janelas.remove(chave);
            abrirEspaco(agora);
            janelas.put(chave, new Janela(agora));
            return;
        }
        if (janela.pedidos >= MAXIMO_DE_PEDIDOS_POR_EMAIL) {
            // RS-33: nem e-mail nem IP no log
            LOG.warn("Pedido de redefinição de senha recusado pelo limite por e-mail");
            throw new MuitasTentativasException("Muitos pedidos. Aguarde até 1 hora e tente de novo.");
        }
        janela.pedidos++;
    }

    private void abrirEspaco(Instant agora) {
        if (janelas.size() < TETO_DE_ENTRADAS) {
            return;
        }
        janelas.values().removeIf(janela -> janela.vencida(agora));
        if (janelas.size() < TETO_DE_ENTRADAS) {
            return;
        }
        // só sai janela abaixo do limite: quem inunda e-mails não apaga o bloqueio da vítima nem trava quem chega (RS-38)
        var abaixoDoLimite = janelas.values().stream().filter(janela -> janela.pedidos < MAXIMO_DE_PEDIDOS_POR_EMAIL).findFirst();
        if (abaixoDoLimite.isPresent()) {
            janelas.values().remove(abaixoDoLimite.get());
            return;
        }
        LOG.warn("Pedido de redefinição de senha recusado: limite de e-mails acompanhados atingido");
        throw new MuitasTentativasException("Muitos pedidos. Aguarde até 1 hora e tente de novo.");
    }
}
