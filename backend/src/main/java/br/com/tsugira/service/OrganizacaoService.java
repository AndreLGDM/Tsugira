package br.com.tsugira.service;

import java.time.Clock;
import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.CadastroOrganizacaoRequest;
import br.com.tsugira.dto.OrganizacaoRequest;
import br.com.tsugira.dto.OrganizacaoResponse;
import br.com.tsugira.dto.RejeicaoRequest;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.DecisaoOrganizacaoRepository;
import br.com.tsugira.repository.OrganizacaoRepository;

@Service
public class OrganizacaoService {

    private static final String NAO_ENCONTRADA = "Organização não encontrada.";

    private final OrganizacaoRepository organizacaoRepository;
    private final DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;
    private final UsuarioService usuarioService;
    private final Clock clock;

    public OrganizacaoService(OrganizacaoRepository organizacaoRepository,
            DecisaoOrganizacaoRepository decisaoOrganizacaoRepository, UsuarioService usuarioService, Clock clock) {
        this.organizacaoRepository = organizacaoRepository;
        this.decisaoOrganizacaoRepository = decisaoOrganizacaoRepository;
        this.usuarioService = usuarioService;
        this.clock = clock;
    }

    /** RF-02 / CA-5: usuário e organização na mesma transação; qualquer falha desfaz os dois. */
    @Transactional
    public OrganizacaoResponse cadastrar(CadastroOrganizacaoRequest request) {
        Usuario responsavel;
        try {
            // RS-12: o perfil do pedido nunca é lido
            responsavel = usuarioService.criarUsuario(request.responsavel(), Perfil.ORGANIZACAO);
        } catch (CampoInvalidoException e) {
            // as chaves de campos seguem o corpo enviado
            throw new CampoInvalidoException("responsavel." + e.getCampo(), e.getMessage());
        }
        Organizacao organizacao = new Organizacao();
        organizacao.setUsuario(responsavel);
        organizacao.setStatus(StatusOrganizacao.PENDENTE);
        organizacao.setCriadoEm(LocalDateTime.now(clock));
        preencher(organizacao, request.organizacao());
        return OrganizacaoResponse.de(organizacaoRepository.save(organizacao));
    }

    @Transactional(readOnly = true)
    public OrganizacaoResponse buscarMinha(Long usuarioId) {
        return OrganizacaoResponse.de(daSessao(usuarioId));
    }

    @Transactional
    public OrganizacaoResponse atualizarMinha(OrganizacaoRequest request, Long usuarioId) {
        Organizacao organizacao = daSessao(usuarioId);
        // RS-35: o status vem do banco; aprovada não troca de nome
        if (organizacao.getStatus() == StatusOrganizacao.APROVADA && !organizacao.getNome().equals(request.nome())) {
            throw new CampoInvalidoException("nome", "O nome não pode ser alterado depois da aprovação.");
        }
        preencher(organizacao, request);
        // RS-15: rejeitada que salva volta para análise; aprovada continua aprovada
        if (organizacao.getStatus() == StatusOrganizacao.REJEITADA) {
            organizacao.setStatus(StatusOrganizacao.PENDENTE);
            organizacao.setMotivoRejeicao(null);
        }
        return OrganizacaoResponse.de(organizacaoRepository.save(organizacao));
    }

    @Transactional(readOnly = true)
    public Page<OrganizacaoResponse> listar(StatusOrganizacao status, Pageable pageable) {
        // RS-26: o sort do cliente é descartado; a ordem é sempre a do id
        Pageable pagina = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by("id"));
        Page<Organizacao> organizacoes = status == null
                ? organizacaoRepository.findByUsuarioIsNotNull(pagina)
                : organizacaoRepository.findByStatusAndUsuarioIsNotNull(status, pagina);
        return organizacoes.map(OrganizacaoResponse::de);
    }

    @Transactional
    public OrganizacaoResponse aprovar(Long id, Long usuarioId) {
        return decidir(id, StatusOrganizacao.APROVADA, null, usuarioId);
    }

    @Transactional
    public OrganizacaoResponse rejeitar(Long id, RejeicaoRequest request, Long usuarioId) {
        return decidir(id, StatusOrganizacao.REJEITADA, request.motivo(), usuarioId);
    }

    private Organizacao daSessao(Long usuarioId) {
        return organizacaoRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADA));
    }

    /** RS-15: muda o status e acrescenta ao histórico; autor e data vêm da sessão e do relógio, nunca do corpo. */
    private OrganizacaoResponse decidir(Long id, StatusOrganizacao decisao, String motivo, Long autorId) {
        Organizacao organizacao = organizacaoRepository.findByIdAndUsuarioIsNotNull(id)
                .orElseThrow(() -> new NaoEncontradoException(NAO_ENCONTRADA));
        organizacao.setStatus(decisao);
        organizacao.setMotivoRejeicao(motivo);
        organizacaoRepository.save(organizacao);

        DecisaoOrganizacao registro = new DecisaoOrganizacao();
        registro.setOrganizacao(organizacao);
        registro.setDecisao(decisao);
        registro.setMotivo(motivo);
        registro.setAutorId(autorId);
        registro.setDecididoEm(LocalDateTime.now(clock));
        decisaoOrganizacaoRepository.save(registro);
        return OrganizacaoResponse.de(organizacao);
    }

    private static void preencher(Organizacao organizacao, OrganizacaoRequest dados) {
        organizacao.setNome(dados.nome());
        organizacao.setDescricao(dados.descricao());
        organizacao.setCidade(dados.cidade());
        organizacao.setUf(Uf.valueOf(dados.uf()));
        // link vazio é o mesmo que sem link
        organizacao.setLink(dados.link() == null || dados.link().isEmpty() ? null : dados.link());
    }
}
