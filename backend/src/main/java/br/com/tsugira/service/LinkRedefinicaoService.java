package br.com.tsugira.service;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Base64;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import br.com.tsugira.model.RedefinicaoSenha;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.RedefinicaoSenhaRepository;
import br.com.tsugira.repository.UsuarioRepository;

/**
 * O trabalho que roda depois da resposta do pedido (RS-36). Fica em outro bean para o @Async passar pelo proxy.
 */
@Service
public class LinkRedefinicaoService {

    private static final Logger LOG = LoggerFactory.getLogger(LinkRedefinicaoService.class);

    private static final SecureRandom ALEATORIO = new SecureRandom();
    private static final long VALIDADE_EM_MINUTOS = 30;

    private final UsuarioRepository usuarioRepository;
    private final RedefinicaoSenhaRepository redefinicaoSenhaRepository;
    private final EmailSender emailSender;
    private final Clock clock;
    private final String frontendOrigem;

    public LinkRedefinicaoService(UsuarioRepository usuarioRepository, RedefinicaoSenhaRepository redefinicaoSenhaRepository,
            EmailSender emailSender, Clock clock, @Value("${FRONTEND_ORIGEM}") String frontendOrigem) {
        this.usuarioRepository = usuarioRepository;
        this.redefinicaoSenhaRepository = redefinicaoSenhaRepository;
        this.emailSender = emailSender;
        this.clock = clock;
        this.frontendOrigem = frontendOrigem;
    }

    /** Conta ausente ou desativada: não faz nada. Qualquer falha vira uma linha de log só com o id e o tipo (RS-33, RS-42). */
    // Sem @Transactional: a gravação confirma no próprio saveAndFlush e só então o link sai; com o envio dentro da transação,
    // quem clicasse no link (ou pedisse de novo) antes do commit não veria o registro.
    @Async
    public void enviar(String email) {
        Long usuarioId = null;
        try {
            Usuario usuario = usuarioRepository.findByEmail(email).filter(Usuario::isAtivo).orElse(null);
            if (usuario == null) {
                return;
            }
            usuarioId = usuario.getId();
            byte[] bytes = new byte[32];
            ALEATORIO.nextBytes(bytes);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

            RedefinicaoSenha pedido = redefinicaoSenhaRepository.findByUsuarioId(usuarioId).orElseGet(RedefinicaoSenha::new);
            pedido.setUsuario(usuario);
            pedido.setTokenHash(RedefinicaoSenha.hashDe(token));
            pedido.setVenceEm(LocalDateTime.now(clock).plusMinutes(VALIDADE_EM_MINUTOS));
            // flush aqui, e não no commit: uma falha de gravação ainda cai no catch (RS-42)
            redefinicaoSenhaRepository.saveAndFlush(pedido);

            // RS-41: o token vai no fragmento, que o navegador não envia a servidor nenhum
            emailSender.enviarLinkRedefinicao(usuarioId, usuario.getEmail(), frontendOrigem + "/nova-senha#token=" + token);
        } catch (Exception e) {
            LOG.error("Falha ao enviar o link de redefinição de senha (conta {}): {}", usuarioId, e.getClass().getSimpleName());
        }
    }
}
