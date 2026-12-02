package br.com.tsugira.config;

import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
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
public class AdminInicializador implements ApplicationRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final Validator validator;
    private final Clock clock;
    private final String adminEmail;
    private final String adminSenha;

    // sem a variável, o padrão vazio quer dizer "não criar ADMIN"; não é uma credencial
    public AdminInicializador(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
            Validator validator, Clock clock, @Value("${ADMIN_EMAIL:}") String adminEmail,
            @Value("${ADMIN_SENHA:}") String adminSenha) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.validator = validator;
        this.clock = clock;
        this.adminEmail = adminEmail;
        this.adminSenha = adminSenha;
    }

    @Override
    public void run(ApplicationArguments args) {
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
}
