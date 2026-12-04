package br.com.tsugira;

import java.time.Duration;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import br.com.tsugira.service.EmailSender;

/**
 * Remetente simulado dos testes (05-arquitetura.md, "Nos testes"; RS-42): nenhum e-mail sai de verdade.
 * Guarda cada envio para o teste ler o link, porque o banco só tem o hash do token (RS-37). Pode ser
 * parado, para provar que a resposta não espera o envio (RS-36), ou mandado falhar (RS-42).
 */
public class RemetenteSimulado implements EmailSender {

    public record Envio(Long usuarioId, String destinatario, String link) {

        /** O token que vai no fragmento do link (RS-41). */
        public String token() {
            return link.substring(link.indexOf("#token=") + "#token=".length());
        }
    }

    private final BlockingQueue<Envio> envios = new LinkedBlockingQueue<>();
    private volatile CountDownLatch trava = new CountDownLatch(0);
    private volatile RuntimeException falha;

    @Override
    public void enviarLinkRedefinicao(Long usuarioId, String destinatario, String link) {
        try {
            trava.await(10, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        if (falha != null) {
            throw falha;
        }
        envios.add(new Envio(usuarioId, destinatario, link));
    }

    public void limpar() {
        trava.countDown();
        falha = null;
        envios.clear();
    }

    /** Segura cada envio até liberar() (RS-36: a resposta não espera o trabalho assíncrono). */
    public void parar() {
        trava = new CountDownLatch(1);
    }

    public void liberar() {
        trava.countDown();
    }

    public void falharCom(RuntimeException erro) {
        falha = erro;
    }

    /** O próximo envio, esperando até 5 segundos pelo trabalho assíncrono. */
    public Envio proximo() {
        try {
            Envio envio = envios.poll(5, TimeUnit.SECONDS);
            if (envio == null) {
                throw new AssertionError("o remetente simulado deveria ter recebido um link, e não recebeu em 5 segundos");
            }
            return envio;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AssertionError(e);
        }
    }

    /** Confere que nenhum envio chega durante a espera. */
    public void nenhumEnvioEm(Duration espera) {
        try {
            Envio envio = envios.poll(espera.toMillis(), TimeUnit.MILLISECONDS);
            if (envio != null) {
                throw new AssertionError("o remetente simulado não deveria ter recebido link, e recebeu um para a conta "
                        + envio.usuarioId());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AssertionError(e);
        }
    }
}
