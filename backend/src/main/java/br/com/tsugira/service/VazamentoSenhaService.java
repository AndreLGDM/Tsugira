package br.com.tsugira.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.HexFormat;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import br.com.tsugira.dto.VazamentoSenhaRequest;
import br.com.tsugira.dto.VazamentoSenhaResponse;
import br.com.tsugira.exception.ConsultaDeVazamentoIndisponivelException;

/**
 * Consulta de senha vazada por k-anonimato (RS-47): só os 5 primeiros caracteres do SHA-1 saem do
 * servidor. Qualquer falha do serviço externo vira ConsultaDeVazamentoIndisponivelException (503).
 */
@Service
public class VazamentoSenhaService {

    private static final Logger LOG = LoggerFactory.getLogger(VazamentoSenhaService.class);
    private static final Pattern LINHA = Pattern.compile("[0-9A-F]{35}:[0-9]{1,18}");

    private final RestClient cliente;

    /**
     * O projeto não tem o módulo spring-boot-restclient, então o Boot não publica o RestClient.Builder:
     * sem bean, usa o do próprio Spring Framework. Trocar por injeção direta se o módulo entrar.
     */
    public VazamentoSenhaService(ObjectProvider<RestClient.Builder> builder,
            @Value("${tsugira.pwned-passwords.url}") String urlBase) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(Duration.ofSeconds(2));
        fabrica.setReadTimeout(Duration.ofSeconds(2));
        this.cliente = builder.getIfAvailable(RestClient::builder).baseUrl(urlBase).requestFactory(fabrica).build();
    }

    public VazamentoSenhaResponse consultarVazamento(VazamentoSenhaRequest request) {
        String hash = sha1(request.senha());
        return new VazamentoSenhaResponse(consultar(hash.substring(0, 5), hash.substring(5)));
    }

    private boolean consultar(String prefixo, String sufixo) {
        ResponseEntity<String> resposta;
        try {
            resposta = cliente.get().uri("/range/{prefixo}", prefixo)
                    .header("Add-Padding", "true").retrieve().toEntity(String.class);
        } catch (RestClientResponseException e) { // a mensagem e o rastro trazem o endereço com o prefixo: não vão ao log
            LOG.warn("Consulta de senha vazada sem resposta válida, status {}.", e.getStatusCode().value());
            throw new ConsultaDeVazamentoIndisponivelException();
        } catch (RuntimeException e) {
            LOG.warn("Consulta de senha vazada falhou: {}.", e.getClass().getSimpleName());
            throw new ConsultaDeVazamentoIndisponivelException();
        }
        if (resposta.getStatusCode().value() != 200) {
            LOG.warn("Consulta de senha vazada sem resposta válida, status {}.", resposta.getStatusCode().value());
            throw new ConsultaDeVazamentoIndisponivelException();
        }
        return contem(resposta.getBody(), sufixo);
    }

    /** Corpo vazio ou linha fora do formato invalida a resposta inteira; contagem 0 é preenchimento. */
    private static boolean contem(String corpo, String sufixo) {
        if (corpo == null || corpo.isBlank()) { // com Add-Padding, 200 sem linhas não é resposta do serviço
            LOG.warn("Consulta de senha vazada com resposta fora do formato.");
            throw new ConsultaDeVazamentoIndisponivelException();
        }
        boolean encontrado = false;
        for (String linha : corpo.split("\r?\n")) {
            if (!LINHA.matcher(linha).matches()) {
                LOG.warn("Consulta de senha vazada com resposta fora do formato.");
                throw new ConsultaDeVazamentoIndisponivelException();
            }
            if (linha.startsWith(sufixo) && Long.parseLong(linha.substring(36)) > 0) {
                encontrado = true;
            }
        }
        return encontrado;
    }

    private static String sha1(String senha) {
        try {
            return HexFormat.of().withUpperCase()
                    .formatHex(MessageDigest.getInstance("SHA-1").digest(senha.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e); // SHA-1 é obrigatório em toda JVM
        }
    }
}
