package br.com.tsugira;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.UncheckedIOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.CopyOnWriteArrayList;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

/**
 * Serviço Pwned Passwords simulado, num servidor HTTP local do próprio JDK (RS-47: nenhum teste
 * chama o serviço real). Guarda cada pedido recebido e responde com o status e o corpo definidos.
 */
public final class ServicoDeSenhasVazadasSimulado {

    /** O que chegou ao serviço simulado: método, caminho, consulta, cabeçalhos e corpo. */
    public record Pedido(String metodo, String caminho, String consulta, Map<String, List<String>> cabecalhos, String corpo) {

        public String cabecalho(String nome) {
            List<String> valores = cabecalhos.get(nome);
            return valores == null || valores.isEmpty() ? null : valores.get(0);
        }
    }

    /** Com Add-Padding: true o serviço real nunca responde corpo vazio: sem a senha na faixa, só preenchimento. */
    private static final String SO_PREENCHIMENTO =
            "00D4F6E8FA6EECAD2A3AA415EEC418D38EC:0\r\nFFF2A7D4B1C0E9A6F3D5E8B7C4A1D2E3F40:0";

    private final HttpServer servidor;
    private final List<Pedido> pedidos = new CopyOnWriteArrayList<>();
    private volatile int status = 200;
    private volatile String corpo = SO_PREENCHIMENTO;

    private ServicoDeSenhasVazadasSimulado(HttpServer servidor) {
        this.servidor = servidor;
    }

    public static ServicoDeSenhasVazadasSimulado iniciar() {
        try {
            HttpServer servidor = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
            ServicoDeSenhasVazadasSimulado simulado = new ServicoDeSenhasVazadasSimulado(servidor);
            servidor.createContext("/", simulado::atender);
            servidor.start();
            return simulado;
        } catch (IOException e) {
            throw new UncheckedIOException("Não foi possível iniciar o serviço de senhas vazadas simulado.", e);
        }
    }

    private void atender(HttpExchange troca) throws IOException {
        Map<String, List<String>> cabecalhos = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
        troca.getRequestHeaders().forEach((nome, valores) -> cabecalhos.put(nome, List.copyOf(valores)));
        String corpoRecebido;
        try (InputStream entrada = troca.getRequestBody()) {
            corpoRecebido = new String(entrada.readAllBytes(), StandardCharsets.UTF_8);
        }
        pedidos.add(new Pedido(troca.getRequestMethod(), troca.getRequestURI().getRawPath(),
                troca.getRequestURI().getRawQuery(), cabecalhos, corpoRecebido));
        byte[] resposta = corpo.getBytes(StandardCharsets.UTF_8);
        troca.getResponseHeaders().add("Content-Type", "text/plain");
        troca.sendResponseHeaders(status, resposta.length == 0 ? -1 : resposta.length);
        try (OutputStream saida = troca.getResponseBody()) {
            saida.write(resposta);
        }
    }

    /** Endereço base, no formato de tsugira.pwned-passwords.url. */
    public String url() {
        return "http://127.0.0.1:" + servidor.getAddress().getPort();
    }

    public void responder(int novoStatus, String novoCorpo) {
        this.status = novoStatus;
        this.corpo = novoCorpo;
    }

    /** Volta ao padrão (200 só com linhas de preenchimento, contagem 0: nenhuma senha vazada) e esquece os pedidos. */
    public void limpar() {
        pedidos.clear();
        responder(200, SO_PREENCHIMENTO);
    }

    public List<Pedido> pedidos() {
        return List.copyOf(pedidos);
    }

    public void parar() {
        servidor.stop(0);
    }

    /** SHA-1 dos bytes da senha em hexadecimal maiúsculo, calculado no próprio teste. */
    public static String sha1(String senha) {
        try {
            return HexFormat.of().withUpperCase()
                    .formatHex(MessageDigest.getInstance("SHA-1").digest(senha.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    public static String prefixo(String senha) {
        return sha1(senha).substring(0, 5);
    }

    public static String sufixo(String senha) {
        return sha1(senha).substring(5);
    }

    /** Corpo no formato do serviço (SUFIXO:CONTAGEM, separado por CRLF), com linhas de preenchimento. */
    public static String linhas(String... linhasDoMeio) {
        StringBuilder corpo = new StringBuilder()
                .append("0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n")
                .append("00D4F6E8FA6EECAD2A3AA415EEC418D38EC:0\r\n");
        for (String linha : linhasDoMeio) {
            corpo.append(linha).append("\r\n");
        }
        return corpo.append("FFF2A7D4B1C0E9A6F3D5E8B7C4A1D2E3F40:0").toString();
    }
}
