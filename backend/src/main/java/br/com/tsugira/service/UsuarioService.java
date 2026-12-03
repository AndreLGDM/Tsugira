package br.com.tsugira.service;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.UsuarioResponse;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private static final String EMAIL_REPETIDO = "Este e-mail já está cadastrado.";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, Clock clock) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
    }

    @Transactional
    public UsuarioResumoResponse cadastrarCidadao(CadastroUsuarioRequest request) {
        return UsuarioResumoResponse.de(criarUsuario(request, Perfil.CIDADAO));
    }

    @Transactional
    public Usuario criarUsuario(CadastroUsuarioRequest request, Perfil perfil) {
        // RF-01 / CA-21: o nome vale sem os espaços das pontas, e a conferência vem antes da de idade
        // strip() não remove o espaço não separável (U+00A0); espaços Unicode mais raros (U+2007, U+202F, U+FEFF)
        // continuam, e só o trim() da tela os barra
        String nome = aparar(request.nome());
        if (nome.length() < 2) {
            throw new CampoInvalidoException("nome", "O nome deve ter de 2 a 120 caracteres.");
        }
        LocalDate nascimento = request.dataNascimento();
        if (nascimento == null) {
            throw new CampoInvalidoException("dataNascimento", "Informe a data de nascimento.");
        }
        // RS-34: 18 anos completos até hoje, no fuso do relógio injetado
        if (nascimento.plusYears(18).isAfter(LocalDate.now(clock))) {
            throw new CampoInvalidoException("dataNascimento", "É preciso ter 18 anos ou mais para se cadastrar.");
        }
        String email = Usuario.normalizarEmail(request.email());
        if (usuarioRepository.existsByEmail(email)) {
            throw new ConflitoException(EMAIL_REPETIDO);
        }
        Usuario usuario = new Usuario();
        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setSenha(passwordEncoder.encode(request.senha()));
        usuario.setDataNascimento(nascimento);
        usuario.setPerfil(perfil);
        usuario.setAtivo(true);
        usuario.setCriadoEm(LocalDateTime.now(clock));
        try {
            return usuarioRepository.saveAndFlush(usuario);
        } catch (DataIntegrityViolationException e) {
            // corrida entre duas requisições com o mesmo e-mail: a restrição do banco decide (RS-23)
            throw new ConflitoException(EMAIL_REPETIDO);
        }
    }

    /**
     * Tira os espaços das pontas, inclusive o não separável (U+00A0), que o strip() não remove.
     * Laço de índices em vez de regex: tempo linear mesmo com milhares de espaços (RS-16).
     */
    static String aparar(String texto) {
        int inicio = 0;
        int fim = texto.length();
        while (inicio < fim && ehEspaco(texto.charAt(inicio))) {
            inicio++;
        }
        while (fim > inicio && ehEspaco(texto.charAt(fim - 1))) {
            fim--;
        }
        return texto.substring(inicio, fim);
    }

    private static boolean ehEspaco(char c) {
        return Character.isWhitespace(c) || c == '\u00A0';
    }

    @Transactional(readOnly = true)
    public UsuarioResponse buscarEu(Long usuarioId) {
        return usuarioRepository.findById(usuarioId)
                .map(UsuarioResponse::de)
                .orElseThrow(() -> new NaoEncontradoException("Usuário não encontrado."));
    }
}
