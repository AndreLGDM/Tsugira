package br.com.tsugira.service;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.BuscaUsuariosRequest;
import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.ExclusaoContaRequest;
import br.com.tsugira.dto.SenhaRequest;
import br.com.tsugira.dto.SituacaoUsuarioRequest;
import br.com.tsugira.dto.UsuarioRequest;
import br.com.tsugira.dto.UsuarioResponse;
import br.com.tsugira.dto.UsuarioResumoResponse;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.AcaoUsuario;
import br.com.tsugira.model.DecisaoUsuario;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.DecisaoOrganizacaoRepository;
import br.com.tsugira.repository.DecisaoUsuarioRepository;
import br.com.tsugira.repository.InscricaoRepository;
import br.com.tsugira.repository.OrganizacaoRepository;
import br.com.tsugira.repository.RedefinicaoSenhaRepository;
import br.com.tsugira.repository.UsuarioRepository;
import br.com.tsugira.validation.SenhaValidaValidator;

@Service
public class UsuarioService {

    private static final String EMAIL_REPETIDO = "Este e-mail já está cadastrado.";
    private static final String NAO_ENCONTRADO = "Usuário não encontrado.";

    private static final String SENHA_ATUAL_INCORRETA = "Senha atual incorreta.";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;
    private final OrganizacaoRepository organizacaoRepository;
    private final OportunidadeService oportunidadeService;
    private final InscricaoRepository inscricaoRepository;
    private final RedefinicaoSenhaRepository redefinicaoSenhaRepository;
    private final DecisaoUsuarioRepository decisaoUsuarioRepository;
    private final DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;
    private final TentativaLoginService tentativaLoginService;
    private final String adminEmail;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, Clock clock,
            OrganizacaoRepository organizacaoRepository, OportunidadeService oportunidadeService,
            InscricaoRepository inscricaoRepository, RedefinicaoSenhaRepository redefinicaoSenhaRepository,
            DecisaoUsuarioRepository decisaoUsuarioRepository,
            DecisaoOrganizacaoRepository decisaoOrganizacaoRepository, TentativaLoginService tentativaLoginService,
            @Value("${ADMIN_EMAIL:}") String adminEmail) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
        this.organizacaoRepository = organizacaoRepository;
        this.oportunidadeService = oportunidadeService;
        this.inscricaoRepository = inscricaoRepository;
        this.redefinicaoSenhaRepository = redefinicaoSenhaRepository;
        this.decisaoUsuarioRepository = decisaoUsuarioRepository;
        this.decisaoOrganizacaoRepository = decisaoOrganizacaoRepository;
        this.tentativaLoginService = tentativaLoginService;
        this.adminEmail = adminEmail == null ? "" : Usuario.normalizarEmail(adminEmail);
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
        String nome = nomeAparado(request.nome());
        LocalDate nascimento = request.dataNascimento();
        if (nascimento == null) {
            throw new CampoInvalidoException("dataNascimento", "Informe a data de nascimento.");
        }
        // RS-34: 18 anos completos até hoje, no fuso do relógio injetado; a conta é sobre hoje, nunca sobre a data recebida
        LocalDate hoje = LocalDate.now(clock);
        if (nascimento.isAfter(hoje.minusYears(18))) {
            throw new CampoInvalidoException("dataNascimento", "É preciso ter 18 anos ou mais para se cadastrar.");
        }
        // RF-02 / CA-7: até 120 anos completos; quem completaria 121 até hoje é recusado
        if (!nascimento.isAfter(hoje.minusYears(121))) {
            throw new CampoInvalidoException("dataNascimento", "A data indica mais de 120 anos. Confira o ano de nascimento.");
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

    private static String nomeAparado(String bruto) {
        String nome = aparar(bruto);
        if (nome.length() < 2) {
            throw new CampoInvalidoException("nome", "O nome deve ter de 2 a 120 caracteres.");
        }
        return nome;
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
        return UsuarioResponse.de(daSessao(usuarioId));
    }

    /** UC-06: só o nome muda; e-mail, data de nascimento e perfil não vêm do corpo (RS-12). */
    @Transactional
    public UsuarioResponse atualizarEu(UsuarioRequest request, Long usuarioId) {
        Usuario usuario = daSessao(usuarioId);
        usuario.setNome(nomeAparado(request.nome()));
        return UsuarioResponse.de(usuarioRepository.save(usuario));
    }

    /** UC-07, RS-40: a troca grava o corte das sessões; o controller emite o cookie novo depois. */
    @Transactional
    public void alterarSenha(SenhaRequest request, Long usuarioId) {
        Usuario usuario = daSessao(usuarioId);
        conferirSenhaAtual(usuario, request.senhaAtual());
        usuario.setSenha(passwordEncoder.encode(request.novaSenha()));
        usuario.setSenhaAlteradaEm(LocalDateTime.now(clock).truncatedTo(ChronoUnit.SECONDS));
        usuarioRepository.save(usuario);
    }

    /** UC-08, RS-32: tudo numa transação; qualquer falha, inclusive a de versão de uma oportunidade, desfaz tudo. */
    @Transactional
    public void excluirConta(ExclusaoContaRequest request, Long usuarioId) {
        Usuario usuario = daSessao(usuarioId);
        conferirSenhaAtual(usuario, request.senhaAtual());
        if (usuario.getPerfil() == Perfil.ORGANIZACAO) {
            // ADR-014: a organização fica, sem responsável, e as oportunidades dela saem do ar (RS-50)
            organizacaoRepository.findByUsuarioId(usuarioId).ifPresent(organizacao -> {
                oportunidadeService.removerDaOrganizacao(organizacao.getId(), usuarioId);
                // RS-52: o número não fica depois da exclusão; o histórico guarda a conferência e a data
                decisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(organizacao.getId())
                        .forEach(decisao -> decisao.setCnpj(null));
                organizacao.setCnpj(null);
                organizacao.setUsuario(null);
                organizacao.setContaExcluidaEm(LocalDateTime.now(clock));
                organizacaoRepository.save(organizacao);
            });
        } else {
            inscricaoRepository.deleteByUsuarioId(usuarioId);
        }
        redefinicaoSenhaRepository.deleteByUsuarioId(usuarioId);
        usuarioRepository.delete(usuario);
    }

    /** UC-31: situação, perfil e busca opcionais; o termo nunca vai para o log (RS-33). */
    @Transactional(readOnly = true)
    public Page<UsuarioResumoResponse> listar(BuscaUsuariosRequest request, Pageable pageable) {
        String busca = request.busca() == null ? "" : aparar(request.busca());
        if (busca.length() == 1) {
            throw new CampoInvalidoException("busca", "A busca deve ter de 2 a 254 caracteres.");
        }
        Boolean ativo = request.situacao() == null || request.situacao().equals("ATIVAS") ? Boolean.TRUE
                : request.situacao().equals("DESATIVADAS") ? Boolean.FALSE : null;
        Perfil perfil = request.perfil() == null ? null : Perfil.valueOf(request.perfil());
        // RS-26: o sort do cliente é descartado; a ordem é sempre a do id
        return usuarioRepository.listarComFiltros(ativo, perfil, busca.isEmpty() ? null : busca.toLowerCase(Locale.ROOT),
                PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by("id")))
                .map(UsuarioResumoResponse::de);
    }

    /** UC-32, RS-51: a mudança e o registro são gravados juntos; o motivo só vale para desativar e fica como veio. */
    @Transactional
    public UsuarioResumoResponse alterarSituacao(Long id, SituacaoUsuarioRequest request, Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(id).orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADO));
        boolean ativo = request.ativo();
        String motivo = ativo ? null : TextoNormalizado.motivoDoAdmin(request.motivo());
        if (!ativo && id.equals(usuarioId)) {
            throw new ConflitoException("Você não pode desativar a própria conta.");
        }
        if (usuario.isAtivo() == ativo) {
            return UsuarioResumoResponse.de(usuario);
        }
        // RS-55 (PT-8): só a conta do ADMIN_EMAIL atual pode ser ADMIN ativa; sem ADMIN_EMAIL, nenhuma é a atual
        if (ativo && usuario.getPerfil() == Perfil.ADMIN && !Usuario.normalizarEmail(usuario.getEmail()).equals(adminEmail)) {
            throw new ConflitoException("Só a conta do ADMIN_EMAIL atual pode ser ADMIN ativa. "
                    + "Para reativar esta conta, troque o ADMIN_EMAIL e reinicie o sistema.");
        }
        usuario.setAtivo(ativo);
        usuarioRepository.save(usuario);
        DecisaoUsuario registro = new DecisaoUsuario();
        registro.setUsuarioId(id);
        registro.setAcao(ativo ? AcaoUsuario.REATIVAR : AcaoUsuario.DESATIVAR);
        registro.setAutorId(usuarioId);
        registro.setDecididoEm(LocalDateTime.now(clock));
        registro.setMotivo(motivo);
        // a falha daqui não é tratada: a transação desfaz a mudança da conta (RS-51)
        decisaoUsuarioRepository.save(registro);
        if (!ativo) {
            // RS-37: o link pedido antes da desativação não vale depois da reativação
            redefinicaoSenhaRepository.deleteByUsuarioId(id);
        }
        return UsuarioResumoResponse.de(usuario);
    }

    private Usuario daSessao(Long usuarioId) {
        return usuarioRepository.findById(usuarioId).orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADO));
    }

    /** RS-04, RS-32: a senha atual conta no mesmo contador do login; caractere fora do conjunto é senha incorreta (ADR-022). */
    private void conferirSenhaAtual(Usuario usuario, String senhaAtual) {
        boolean confere = tentativaLoginService.tentar(usuario.getEmail(),
                () -> SenhaValidaValidator.conferivel(senhaAtual) && passwordEncoder.matches(senhaAtual, usuario.getSenha()));
        if (!confere) {
            throw new CampoInvalidoException("senhaAtual", SENHA_ATUAL_INCORRETA);
        }
    }
}
