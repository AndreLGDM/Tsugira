package br.com.tsugira.config;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.model.AcaoUsuario;
import br.com.tsugira.model.DecisaoUsuario;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.DecisaoUsuarioRepository;
import br.com.tsugira.repository.RedefinicaoSenhaRepository;
import br.com.tsugira.repository.UsuarioRepository;
import br.com.tsugira.validation.SenhaValidaValidator;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;

/**
 * UC-33: confere o ambiente e deixa a conta do ADMIN_EMAIL como a única ADMIN ativa (RS-29, RS-41, RS-55, ADR-012,
 * ADR-042). Tudo numa transação, com as conferências antes de qualquer gravação. Nunca registra e-mail nem senha.
 */
@Component
@Order(1)
public class AdminInicializador implements ApplicationRunner {

    private static final String DEMO_IGUAL_AO_ADMIN = "DEMO_SENHA não pode ser igual à senha do ADMIN. Troque DEMO_SENHA.";
    private static final Logger LOG = LoggerFactory.getLogger(AdminInicializador.class);

    // esquema, servidor (nome ou [IPv6]) e porta opcional; nada depois: sem caminho, barra, ?, #, usuário@ nem espaço
    private static final Pattern ORIGEM = Pattern.compile("([A-Za-z][A-Za-z0-9+.-]*)://([^/?#@\\s:\\[\\]]+|\\[[0-9A-Fa-f:]+\\])(:\\d{1,5})?");
    private static final List<String> SERVIDORES_LOCAIS = List.of("localhost", "127.0.0.1", "[::1]");

    private final UsuarioRepository usuarioRepository;
    private final DecisaoUsuarioRepository decisaoUsuarioRepository;
    private final RedefinicaoSenhaRepository redefinicaoSenhaRepository;
    private final PasswordEncoder passwordEncoder;
    private final Validator validator;
    private final Clock clock;
    private final String adminEmail;
    private final String adminSenha;
    private final String contatoEmail;
    private final String frontendOrigem;
    private final String smtpHost;
    private final String smtpUser;
    private final String emailRemetente;
    private final boolean demoAtiva;
    private final String demoSenha;
    private final boolean perfilDev;

    // sem a variável, o padrão vazio quer dizer "não mexer nas contas ADMIN"; não é uma credencial
    public AdminInicializador(UsuarioRepository usuarioRepository, DecisaoUsuarioRepository decisaoUsuarioRepository,
            RedefinicaoSenhaRepository redefinicaoSenhaRepository, PasswordEncoder passwordEncoder, Validator validator,
            Clock clock, @Value("${ADMIN_EMAIL:}") String adminEmail, @Value("${ADMIN_SENHA:}") String adminSenha,
            @Value("${CONTATO_EMAIL:}") String contatoEmail, @Value("${FRONTEND_ORIGEM}") String frontendOrigem,
            @Value("${SMTP_HOST:}") String smtpHost, @Value("${SMTP_USER:}") String smtpUser,
            @Value("${EMAIL_REMETENTE:}") String emailRemetente, @Value("${DEMO_ATIVA:false}") boolean demoAtiva,
            @Value("${DEMO_SENHA:}") String demoSenha, Environment environment) {
        this.usuarioRepository = usuarioRepository;
        this.decisaoUsuarioRepository = decisaoUsuarioRepository;
        this.redefinicaoSenhaRepository = redefinicaoSenhaRepository;
        this.passwordEncoder = passwordEncoder;
        this.validator = validator;
        this.clock = clock;
        this.adminEmail = adminEmail;
        this.adminSenha = adminSenha;
        this.contatoEmail = contatoEmail;
        this.frontendOrigem = frontendOrigem;
        this.smtpHost = smtpHost;
        this.smtpUser = smtpUser;
        this.emailRemetente = emailRemetente;
        this.demoAtiva = demoAtiva;
        this.demoSenha = demoSenha;
        this.perfilDev = environment.acceptsProfiles(Profiles.of("dev"));
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        conferirAmbiente();
        if (adminEmail.isBlank()) {
            return;
        }
        String email = Usuario.normalizarEmail(adminEmail);
        Optional<Usuario> existente = usuarioRepository.findByEmail(email);
        Usuario conta;
        boolean reativada = false;
        if (existente.isPresent()) {
            conta = existente.get();
            if (conta.getPerfil() != Perfil.ADMIN) {
                throw new IllegalStateException("ADMIN_EMAIL é o e-mail de uma conta que não é ADMIN. Troque ADMIN_EMAIL.");
            }
            // a ADMIN_SENHA já pode ter saído do ambiente; a DEMO_SENHA também não pode abrir esta conta (RS-29)
            if (demoAtiva && SenhaValidaValidator.conferivel(demoSenha) && passwordEncoder.matches(demoSenha, conta.getSenha())) {
                throw new IllegalStateException(DEMO_IGUAL_AO_ADMIN);
            }
            reativada = !conta.isAtivo();
        } else {
            conta = novaConta(email);
        }
        // daqui em diante só gravações: toda conferência que impede o início já passou
        LocalDateTime agora = LocalDateTime.now(clock);
        if (existente.isEmpty()) {
            usuarioRepository.save(conta);
        } else if (reativada) {
            conta.setAtivo(true);
            usuarioRepository.save(conta);
            registrar(conta.getId(), AcaoUsuario.REATIVAR, "ADMIN_EMAIL atual", agora);
            LOG.info("Conta ADMIN do ADMIN_EMAIL atual reativada, id: {}.", conta.getId());
        }
        List<Usuario> outras = usuarioRepository.findByPerfilAndAtivoTrueAndIdNot(Perfil.ADMIN, conta.getId());
        for (Usuario outra : outras) {
            outra.setAtivo(false);
            usuarioRepository.save(outra);
            registrar(outra.getId(), AcaoUsuario.DESATIVAR, "ADMIN_EMAIL alterado", agora);
            // RS-37: o pedido de redefinição pendente não vale para uma conta desativada
            redefinicaoSenhaRepository.deleteByUsuarioId(outra.getId());
        }
        if (!outras.isEmpty()) {
            LOG.info("Contas ADMIN desativadas por troca do ADMIN_EMAIL, ids: {}.", outras.stream().map(Usuario::getId).toList());
        }
    }

    /** Travas que não consultam o banco, nesta ordem; nenhuma mensagem mostra valor (RS-33). */
    private void conferirAmbiente() {
        if (contatoEmail.isBlank()) {
            if (!perfilDev) {
                throw new IllegalStateException("CONTATO_EMAIL está ausente ou vazia. Defina CONTATO_EMAIL.");
            }
        } else if (igualAoAdmin(contatoEmail)) {
            throw new IllegalStateException("CONTATO_EMAIL não pode ser igual a ADMIN_EMAIL. Troque CONTATO_EMAIL.");
        }
        if (!origemAceita()) {
            throw new IllegalStateException("FRONTEND_ORIGEM deve ser só a origem do site, com https://, sem caminho nem barra no fim. "
                    + "Corrija FRONTEND_ORIGEM.");
        }
        if (!smtpHost.isBlank()) {
            if (igualAoAdmin(smtpUser)) {
                throw new IllegalStateException("SMTP_USER não pode ser igual a ADMIN_EMAIL. Troque SMTP_USER.");
            }
            // "Nome <caixa@exemplo.org>": vale o trecho entre < e >
            String remetente = emailRemetente.replaceAll(".*<|>.*", "");
            if (igualAoAdmin(remetente)) {
                throw new IllegalStateException("EMAIL_REMETENTE não pode ser igual a ADMIN_EMAIL. Troque EMAIL_REMETENTE.");
            }
        }
        if (demoAtiva && !adminSenha.isBlank() && demoSenha.equals(adminSenha)) {
            throw new IllegalStateException(DEMO_IGUAL_AO_ADMIN);
        }
    }

    /** Sem ADMIN_EMAIL, ou com valor vazio, nada é comparado. */
    private boolean igualAoAdmin(String outro) {
        return !adminEmail.isBlank() && !outro.isBlank() && Usuario.normalizarEmail(outro).equals(Usuario.normalizarEmail(adminEmail));
    }

    /** RS-41: só a origem; fora do perfil dev, https, ou http com servidor local (como os testes e o CI sobem). */
    private boolean origemAceita() {
        Matcher origem = ORIGEM.matcher(frontendOrigem);
        if (!origem.matches()) {
            return false;
        }
        String esquema = origem.group(1).toLowerCase(Locale.ROOT);
        return perfilDev || esquema.equals("https")
                || esquema.equals("http") && SERVIDORES_LOCAIS.contains(origem.group(2).toLowerCase(Locale.ROOT));
    }

    private Usuario novaConta(String email) {
        if (adminSenha.isBlank()) {
            throw new IllegalStateException("ADMIN_EMAIL não tem conta. Defina ADMIN_SENHA para criar a conta.");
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
        return admin;
    }

    /** O autor é o sistema: autorId nulo (RS-51, V4_2). */
    private void registrar(Long usuarioId, AcaoUsuario acao, String motivo, LocalDateTime agora) {
        DecisaoUsuario registro = new DecisaoUsuario();
        registro.setUsuarioId(usuarioId);
        registro.setAcao(acao);
        registro.setAutorId(null);
        registro.setDecididoEm(agora);
        registro.setMotivo(motivo);
        decisaoUsuarioRepository.save(registro);
    }
}
