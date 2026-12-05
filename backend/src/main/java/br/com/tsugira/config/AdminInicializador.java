package br.com.tsugira.config;

import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.UsuarioRepository;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;

/** UC-33: cria a conta ADMIN a partir do ambiente, uma vez (RS-29, ADR-012). Nunca registra e-mail nem senha. */
@Component
@Order(1)
public class AdminInicializador implements ApplicationRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final Validator validator;
    private final Clock clock;
    private final String adminEmail;
    private final String adminSenha;
    private final String contatoEmail;
    private final boolean perfilDev;

    // sem a variável, o padrão vazio quer dizer "não criar ADMIN"; não é uma credencial
    public AdminInicializador(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
            Validator validator, Clock clock, @Value("${ADMIN_EMAIL:}") String adminEmail,
            @Value("${ADMIN_SENHA:}") String adminSenha, @Value("${CONTATO_EMAIL:}") String contatoEmail,
            Environment environment) {
        this.contatoEmail = contatoEmail;
        this.perfilDev = environment.acceptsProfiles(Profiles.of("dev"));
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.validator = validator;
        this.clock = clock;
        this.adminEmail = adminEmail;
        this.adminSenha = adminSenha;
    }

    @Override
    public void run(ApplicationArguments args) {
        conferirContato();
        if (adminEmail.isBlank() || adminSenha.isBlank()) {
            return;
        }
        String email = Usuario.normalizarEmail(adminEmail);
        if (usuarioRepository.existsByEmail(email)) {
            return;
        }
        // a mesma política do cadastro (RS-02); a mensagem não repete a senha
        var violacoes = validator.validateValue(CadastroUsuarioRequest.class, "senha", adminSenha);
        if (!violacoes.isEmpty()) {
            throw new IllegalStateException("ADMIN_SENHA fora da política de senha: "
                    + violacoes.stream().map(ConstraintViolation::getMessage).findFirst().orElse(""));
        }
        Usuario admin = new Usuario();
        admin.setNome("Administração");
        admin.setEmail(email);
        admin.setSenha(passwordEncoder.encode(adminSenha));
        admin.setPerfil(Perfil.ADMIN);
        admin.setAtivo(true);
        admin.setCriadoEm(LocalDateTime.now(clock));
        usuarioRepository.save(admin);
    }

    /** IN-5, RS-29: o ADMIN escreve às organizações pelo CONTATO_EMAIL, que não pode ser o e-mail de login. Sem e-mail na mensagem. */
    private void conferirContato() {
        if (contatoEmail.isBlank()) {
            if (!perfilDev) {
                throw new IllegalStateException("CONTATO_EMAIL está ausente ou vazia. Defina CONTATO_EMAIL.");
            }
            return;
        }
        if (!adminEmail.isBlank() && Usuario.normalizarEmail(contatoEmail).equals(Usuario.normalizarEmail(adminEmail))) {
            throw new IllegalStateException("CONTATO_EMAIL não pode ser igual a ADMIN_EMAIL. Troque CONTATO_EMAIL.");
        }
    }
}
