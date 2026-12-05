package br.com.tsugira.service;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.PedidoRedefinicaoRequest;
import br.com.tsugira.dto.RedefinicaoSenhaRequest;
import br.com.tsugira.dto.RedefinicaoSenhaResponse;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.model.RedefinicaoSenha;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.RedefinicaoSenhaRepository;
import br.com.tsugira.repository.UsuarioRepository;

@Service
public class RedefinicaoSenhaService {

    private static final String LINK_NAO_VALE = "Este link não vale mais. Peça um novo.";

    private final LimiteRedefinicaoService limiteRedefinicaoService;
    private final LinkRedefinicaoService linkRedefinicaoService;
    private final RedefinicaoSenhaRepository redefinicaoSenhaRepository;
    private final UsuarioRepository usuarioRepository;
    private final TentativaLoginService tentativaLoginService;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    public RedefinicaoSenhaService(LimiteRedefinicaoService limiteRedefinicaoService,
            LinkRedefinicaoService linkRedefinicaoService, RedefinicaoSenhaRepository redefinicaoSenhaRepository,
            UsuarioRepository usuarioRepository, TentativaLoginService tentativaLoginService,
            PasswordEncoder passwordEncoder, Clock clock) {
        this.limiteRedefinicaoService = limiteRedefinicaoService;
        this.linkRedefinicaoService = linkRedefinicaoService;
        this.redefinicaoSenhaRepository = redefinicaoSenhaRepository;
        this.usuarioRepository = usuarioRepository;
        this.tentativaLoginService = tentativaLoginService;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
    }

    /** RS-36: não consulta o banco nem gera token; nada aqui depende de a conta existir. */
    public void pedirRedefinicao(PedidoRedefinicaoRequest request) {
        String email = Usuario.normalizarEmail(request.email());
        if (email.length() > LimiteRedefinicaoService.TAMANHO_MAXIMO_DO_EMAIL) {
            return;
        }
        limiteRedefinicaoService.registrarPedido(email);
        linkRedefinicaoService.enviar(email);
    }

    @Transactional
    public RedefinicaoSenhaResponse redefinirSenha(RedefinicaoSenhaRequest request) {
        String tokenHash = RedefinicaoSenha.hashDe(request.token());
        Usuario usuario = redefinicaoSenhaRepository.findByTokenHash(tokenHash)
                .map(RedefinicaoSenha::getUsuario).filter(Usuario::isAtivo)
                .orElseThrow(() -> new CampoInvalidoException("token", LINK_NAO_VALE));
        LocalDateTime agora = LocalDateTime.now(clock);
        // RS-37: o consumo atômico é o que impede o uso em paralelo; só depois dele o BCrypt roda (RS-38)
        if (redefinicaoSenhaRepository.consumir(tokenHash, agora) == 0) {
            throw new CampoInvalidoException("token", LINK_NAO_VALE);
        }
        // RS-47: o aviso de senha igual à anterior só existe depois de o link ser gasto
        boolean igualAnterior = passwordEncoder.matches(request.senha(), usuario.getSenha());
        usuario.setSenha(passwordEncoder.encode(request.senha()));
        usuario.setSenhaAlteradaEm(agora.truncatedTo(ChronoUnit.SECONDS));
        usuarioRepository.save(usuario);
        tentativaLoginService.registrarSucesso(usuario.getEmail());
        return new RedefinicaoSenhaResponse(igualAnterior);
    }
}
