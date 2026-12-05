package br.com.tsugira.config;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.AprovacaoRequest;
import br.com.tsugira.dto.CadastroOrganizacaoRequest;
import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.InscricaoRequest;
import br.com.tsugira.dto.OportunidadeRequest;
import br.com.tsugira.dto.OrganizacaoRequest;
import br.com.tsugira.dto.RejeicaoRequest;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.UsuarioRepository;
import br.com.tsugira.service.InscricaoService;
import br.com.tsugira.service.OportunidadeService;
import br.com.tsugira.service.OrganizacaoService;
import br.com.tsugira.service.UsuarioService;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;

/**
 * UC-34: carrega os dados de demonstração chamando os mesmos services dos casos de uso, para as contas passarem pela
 * idade mínima e pelo BCrypt (RS-29). Desligada por padrão. Todos os dados são fictícios.
 * shortcut: as categorias são as seis da migração V2, usadas pelo id (1 a 6); se a V2 mudar, ler as categorias.
 */
@Component
@Order(2) // depois do AdminInicializador, que cria o ADMIN de que as decisões precisam
public class DemoInicializador implements ApplicationRunner {

    private static final String EMAIL_CIDADA = "marina.demo@exemplo.org";
    private static final String EMAIL_TRILHA = "responsavel.trilha.demo@exemplo.org";
    private static final String EMAIL_REDE = "responsavel.rede.demo@exemplo.org";
    private static final String EMAIL_PRIMEIRO_PASSO = "responsavel.primeiropasso.demo@exemplo.org";
    private static final String EMAIL_NOVO_RUMO = "responsavel.novorumo.demo@exemplo.org";
    private static final Set<String> CONFERENCIAS = Set.of("SITE_OU_REDE_SOCIAL", "CONTATO");

    private final Validator validator;
    private final UsuarioRepository usuarioRepository;
    private final UsuarioService usuarioService;
    private final OrganizacaoService organizacaoService;
    private final OportunidadeService oportunidadeService;
    private final InscricaoService inscricaoService;
    private final Environment environment;
    private final Clock clock;
    private final boolean ativa;
    private final String senha;
    private final String adminEmail;
    private final String smtpHost;

    public DemoInicializador(Validator validator, UsuarioRepository usuarioRepository, UsuarioService usuarioService,
            OrganizacaoService organizacaoService, OportunidadeService oportunidadeService,
            InscricaoService inscricaoService, Environment environment, Clock clock,
            @Value("${DEMO_ATIVA:false}") boolean ativa, @Value("${DEMO_SENHA:}") String senha,
            @Value("${ADMIN_EMAIL:}") String adminEmail, @Value("${SMTP_HOST:}") String smtpHost) {
        this.validator = validator;
        this.usuarioRepository = usuarioRepository;
        this.usuarioService = usuarioService;
        this.organizacaoService = organizacaoService;
        this.oportunidadeService = oportunidadeService;
        this.inscricaoService = inscricaoService;
        this.environment = environment;
        this.clock = clock;
        this.ativa = ativa;
        this.senha = senha;
        this.adminEmail = adminEmail;
        this.smtpHost = smtpHost;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!ativa) {
            return;
        }
        // PL-13: dados com e-mails fictícios não convivem com envio de e-mail de verdade; a mensagem não mostra valor
        if (!environment.acceptsProfiles(Profiles.of("dev")) && !smtpHost.isBlank()) {
            throw new IllegalStateException("Os dados de demonstração não podem ser carregados onde há envio de e-mail. "
                    + "Desligue DEMO_ATIVA ou deixe SMTP_HOST vazio.");
        }
        if (senha.isBlank()) {
            throw new IllegalStateException("DEMO_SENHA não foi definida. Defina DEMO_SENHA para carregar os dados de demonstração.");
        }
        var violacoes = validator.validateValue(CadastroUsuarioRequest.class, "senha", senha);
        if (!violacoes.isEmpty()) {
            throw new IllegalStateException("DEMO_SENHA fora da política de senha: "
                    + violacoes.stream().map(ConstraintViolation::getMessage).findFirst().orElse(""));
        }
        // RNF-08 / CA-1: qualquer e-mail da demonstração já no banco quer dizer "já carregada"; nunca derruba o início
        for (String email : new String[] { EMAIL_CIDADA, EMAIL_TRILHA, EMAIL_REDE, EMAIL_PRIMEIRO_PASSO, EMAIL_NOVO_RUMO }) {
            if (usuarioRepository.existsByEmail(email)) {
                return;
            }
        }
        Long adminId = adminEmail.isBlank() ? null
                : usuarioRepository.findByEmail(Usuario.normalizarEmail(adminEmail)).map(Usuario::getId).orElse(null);
        if (adminId == null) {
            throw new IllegalStateException("A conta ADMIN precisa existir para carregar os dados de demonstração. "
                    + "Defina ADMIN_EMAIL e ADMIN_SENHA.");
        }

        Long cidadaId = usuarioService.criarUsuario(responsavel("Marina Duarte Lopes", EMAIL_CIDADA), Perfil.CIDADAO).getId();

        Long trilha = cadastrarOrganizacao("Joana Ribeiro Nunes", EMAIL_TRILHA, "Instituto Trilha Digital",
                "Cursos gratuitos de informática básica e de uso seguro da internet para adultos.", "Recife", "PE");
        Long rede = cadastrarOrganizacao("Carla Mendes Prado", EMAIL_REDE, "Casa Mulheres em Rede",
                "Orientação e oficinas gratuitas de geração de renda para mulheres.", "Salvador", "BA");
        cadastrarOrganizacao("Paulo Andrade Vieira", EMAIL_PRIMEIRO_PASSO, "Coletivo Primeiro Passo",
                "Apoio gratuito para tirar documentos e acessar serviços públicos.", "Fortaleza", "CE");
        Long novoRumo = cadastrarOrganizacao("Rita Barros Matos", EMAIL_NOVO_RUMO, "Grupo Novo Rumo",
                "Encontros gratuitos de orientação para quem busca recolocação.", "Belém", "PA");

        aprovar(trilha, adminId);
        aprovar(rede, adminId);
        organizacaoService.rejeitar(novoRumo, new RejeicaoRequest("Não foi possível confirmar os dados da organização."), adminId);

        Long cursoDeInformatica = oportunidade(EMAIL_TRILHA, "Informática básica para adultos",
                "Aulas de computador e internet, do zero, em turmas pequenas e com material emprestado.",
                4L, "GERAL", "Recife", "PE", "Rua da Aurora, 100", 120);
        oportunidade(EMAIL_TRILHA, "Segurança na internet e golpes digitais",
                "Oficina para aprender a identificar golpes e proteger contas e senhas no celular.",
                4L, "BAIXA_RENDA", "Olinda", "PE", "Avenida Presidente Kennedy, 45", 130);
        oportunidade(EMAIL_REDE, "Costura e geração de renda para mulheres",
                "Curso de corte e costura com orientação para vender o que se produz.",
                5L, "MULHERES", "Salvador", "BA", "Rua Chile, 22", 125);
        oportunidade(EMAIL_REDE, "Orientação para primeiro emprego formal",
                "Encontro para montar currículo e se preparar para entrevistas de emprego.",
                6L, "MULHERES", "Salvador", "BA", "Rua Chile, 22", 135);

        inscricaoService.criar(new InscricaoRequest(cursoDeInformatica, "Quero aprender a usar o computador para procurar emprego."), cidadaId);
    }

    private CadastroUsuarioRequest responsavel(String nome, String email) {
        return new CadastroUsuarioRequest(nome, email, senha, LocalDate.of(1988, 3, 12), true, null);
    }

    private Long cadastrarOrganizacao(String responsavel, String email, String nome, String descricao, String cidade, String uf) {
        return organizacaoService.cadastrar(new CadastroOrganizacaoRequest(responsavel(responsavel, email),
                new OrganizacaoRequest(nome, descricao, cidade, uf, null, null), null)).id();
    }

    private void aprovar(Long organizacaoId, Long adminId) {
        // a versão sai da mesma consulta da janela de aprovação (UC-44), em vez de ser suposta
        Long versao = organizacaoService.consultarAnalise(organizacaoId).versao();
        organizacaoService.aprovar(organizacaoId, new AprovacaoRequest(CONFERENCIAS,
                "Conferido na carga dos dados de demonstração.", versao), adminId);
    }

    private Long oportunidade(String emailDoResponsavel, String titulo, String descricao, Long categoriaId, String publico,
            String cidade, String uf, String local, int diasAteOPrazo) {
        Long responsavelId = usuarioRepository.findByEmail(emailDoResponsavel).orElseThrow().getId();
        LocalDate prazo = LocalDate.now(clock).plusDays(diasAteOPrazo);
        LocalDateTime inicio = prazo.plusDays(7).atTime(14, 0);
        return oportunidadeService.criar(new OportunidadeRequest(titulo, descricao, categoriaId, publico, "PRESENCIAL",
                cidade, uf, local, inicio, prazo, 30, null), responsavelId).id();
    }
}
