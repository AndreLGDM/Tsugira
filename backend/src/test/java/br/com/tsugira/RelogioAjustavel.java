package br.com.tsugira;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

/** Relógio que o teste fixa e adianta (RS-04, RS-05, RS-31, RS-34). */
public class RelogioAjustavel extends Clock {

    public static final ZoneId FUSO = ZoneId.of("America/Sao_Paulo");

    private Instant agora;
    private final ZoneId zona;

    public RelogioAjustavel(Instant agora, ZoneId zona) {
        this.agora = agora;
        this.zona = zona;
    }

    public static RelogioAjustavel em(LocalDateTime dataHora) {
        return new RelogioAjustavel(dataHora.atZone(FUSO).toInstant(), FUSO);
    }

    public synchronized void avancar(Duration duracao) {
        agora = agora.plus(duracao);
    }

    @Override
    public synchronized Instant instant() {
        return agora;
    }

    @Override
    public ZoneId getZone() {
        return zona;
    }

    @Override
    public Clock withZone(ZoneId outraZona) {
        return new RelogioAjustavel(instant(), outraZona);
    }
}
