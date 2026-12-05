package br.com.tsugira.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.BooleanSupplier;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import br.com.tsugira.exception.MuitasTentativasException;
import br.com.tsugira.model.Usuario;

/**
 * Contador de falhas de login na memória (RS-04, ADR-010).
 * shortcut: o contador some ao reiniciar e não é compartilhado entre instâncias; passar para o banco se o backend rodar em mais de uma.
 */
@Service
public class TentativaLoginService {

    private static final Logger LOG = LoggerFactory.getLogger(TentativaLoginService.class);

    private static final int MAXIMO_DE_FALHAS = 5;
    private static final Duration JANELA = Duration.ofMinutes(15);
    private static final Duration BLOQUEIO = Duration.ofMinutes(15);
    private static final int TETO_DE_EMAILS = 10_000;

    private static final class Entrada {
        private final Instant inicioDaJanela;
        private int falhas = 1;
        private Instant bloqueadoAte;

        private Entrada(Instant inicioDaJanela) {
            this.inicioDaJanela = inicioDaJanela;
        }

        private boolean vencida(Instant agora) {
            Instant fim = bloqueadoAte != null ? bloqueadoAte : inicioDaJanela.plus(JANELA);
            return !agora.isBefore(fim);
        }
    }

    // LinkedHashMap em ordem de inserção: a primeira entrada é a mais antiga
    private final Map<String, Entrada> entradas = new LinkedHashMap<>();
    // conferências de senha em andamento por e-mail; não abrem janela nem ocupam o teto
    private final Map<String, Integer> emAndamento = new HashMap<>();
    private final Clock clock;

    public TentativaLoginService(Clock clock) {
        this.clock = clock;
    }

    /**
     * Reserva a tentativa, confere a senha fora da trava e conta a falha (ADR-027, RS-04).
     * Recusa com 429 o e-mail bloqueado ou com 5 entre falhas e conferências em andamento.
     */
    public boolean tentar(String email, BooleanSupplier conferencia) {
        String chave = Usuario.normalizarEmail(email);
        reservar(chave);
        Boolean resultado = null;
        try {
            resultado = conferencia.getAsBoolean();
            return resultado;
        } finally {
            // exceção: resultado fica nulo, a reserva sai e nenhuma falha é contada
            concluir(chave, resultado);
        }
    }

    private synchronized void reservar(String chave) {
        Entrada entrada = entradas.get(chave);
        if (entrada != null && entrada.vencida(clock.instant())) {
            entradas.remove(chave);
            entrada = null;
        }
        if (entrada != null && entrada.bloqueadoAte != null) {
            throw new MuitasTentativasException();
        }
        int falhas = entrada == null ? 0 : entrada.falhas;
        if (falhas + emAndamento.getOrDefault(chave, 0) >= MAXIMO_DE_FALHAS) {
            throw new MuitasTentativasException();
        }
        emAndamento.merge(chave, 1, Integer::sum);
    }

    private synchronized void concluir(String chave, Boolean resultado) {
        emAndamento.computeIfPresent(chave, (k, n) -> n > 1 ? n - 1 : null);
        if (Boolean.FALSE.equals(resultado)) {
            registrarFalha(chave);
        }
    }

    private void registrarFalha(String chave) {
        Instant agora = clock.instant();
        Entrada entrada = entradas.get(chave);
        if (entrada == null || entrada.vencida(agora)) {
            entradas.remove(chave);
            abrirEspaco(agora);
            entradas.put(chave, new Entrada(agora));
            return;
        }
        entrada.falhas++;
        if (entrada.falhas >= MAXIMO_DE_FALHAS) {
            entrada.bloqueadoAte = agora.plus(BLOQUEIO);
            // RS-04, RS-33: sinal para quem lê o log, sem e-mail nem contagem por pessoa
            LOG.warn("Login bloqueado por excesso de tentativas.");
        }
    }

    public synchronized void registrarSucesso(String email) {
        entradas.remove(Usuario.normalizarEmail(email));
    }

    private void abrirEspaco(Instant agora) {
        if (entradas.size() < TETO_DE_EMAILS) {
            return;
        }
        entradas.values().removeIf(entrada -> entrada.vencida(agora));
        if (entradas.size() >= TETO_DE_EMAILS) {
            // preserva bloqueios: sai a mais antiga sem bloqueio; só se todas bloqueiam, o bloqueio mais antigo
            var maisAntiga = entradas.entrySet().stream()
                    .filter(e -> e.getValue().bloqueadoAte == null)
                    .findFirst()
                    .orElse(entradas.entrySet().iterator().next());
            entradas.remove(maisAntiga.getKey());
        }
    }
}
