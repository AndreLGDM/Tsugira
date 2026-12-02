package br.com.ponte.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import br.com.ponte.model.Usuario;

/**
 * Contador de falhas de login na memória (RS-04, ADR-010).
 * shortcut: o contador some ao reiniciar e não é compartilhado entre instâncias; passar para o banco se o backend rodar em mais de uma.
 */
@Service
public class TentativaLoginService {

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
    private final Clock clock;

    public TentativaLoginService(Clock clock) {
        this.clock = clock;
    }

    public synchronized boolean estaBloqueado(String email) {
        Entrada entrada = entradas.get(Usuario.normalizarEmail(email));
        Instant agora = clock.instant();
        return entrada != null && entrada.bloqueadoAte != null && agora.isBefore(entrada.bloqueadoAte);
    }

    public synchronized void registrarFalha(String email) {
        String chave = Usuario.normalizarEmail(email);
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
            entradas.remove(entradas.keySet().iterator().next());
        }
    }
}
