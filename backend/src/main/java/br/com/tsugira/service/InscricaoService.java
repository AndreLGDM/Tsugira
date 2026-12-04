package br.com.tsugira.service;

import java.time.Clock;
import java.time.LocalDateTime;

import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.InscricaoMensagemRequest;
import br.com.tsugira.dto.InscricaoRequest;
import br.com.tsugira.dto.InscricaoResponse;
import br.com.tsugira.dto.InscricoesOportunidadeResponse;
import br.com.tsugira.dto.InscritoResponse;
import br.com.tsugira.dto.StatusInscricaoRequest;
import br.com.tsugira.exception.AcessoNegadoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.Inscricao;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.StatusInscricao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.repository.InscricaoRepository;
import br.com.tsugira.repository.OportunidadeRepository;
import br.com.tsugira.repository.UsuarioRepository;

@Service
public class InscricaoService {

    private static final String OPORTUNIDADE_NAO_ENCONTRADA = "Oportunidade não encontrada.";
    private static final String INSCRICAO_NAO_ENCONTRADA = "Inscrição não encontrada.";
    private static final String ACESSO_NEGADO = "Você não tem permissão para realizar esta operação.";
    private static final String NAO_APROVADA = "Sua organização ainda não foi aprovada para publicar.";
    private static final String JA_INSCRITA = "Você já está inscrito nesta oportunidade.";
    private static final String ENCERRADA = "As inscrições desta oportunidade estão encerradas.";
    private static final String SO_PENDENTE = "A mensagem só pode ser alterada enquanto a inscrição está pendente.";
    private static final String INDISPONIVEL = "Esta oportunidade não está mais disponível.";
    private static final String SEM_VAGA = "Todas as vagas desta oportunidade já foram preenchidas.";

    private final InscricaoRepository inscricaoRepository;
    private final OportunidadeRepository oportunidadeRepository;
    private final UsuarioRepository usuarioRepository;
    private final Clock clock;

    public InscricaoService(InscricaoRepository inscricaoRepository, OportunidadeRepository oportunidadeRepository,
            UsuarioRepository usuarioRepository, Clock clock) {
        this.inscricaoRepository = inscricaoRepository;
        this.oportunidadeRepository = oportunidadeRepository;
        this.usuarioRepository = usuarioRepository;
        this.clock = clock;
    }

    @Transactional
    public InscricaoResponse criar(InscricaoRequest request, Long usuarioId) {
        // RS-14: removida, de organização não aprovada ou inexistente é o mesmo 404
        Oportunidade oportunidade = oportunidadeRepository
                .findByIdAndRemovidaFalseAndOrganizacaoStatus(request.oportunidadeId(), StatusOrganizacao.APROVADA)
                .orElseThrow(() -> new NaoEncontradoException(OPORTUNIDADE_NAO_ENCONTRADA));
        LocalDateTime agora = LocalDateTime.now(clock);
        if (!oportunidade.estaAberta(agora.toLocalDate())) {
            throw new ConflitoException(ENCERRADA);
        }
        if (inscricaoRepository.existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidade.getId())) {
            throw new ConflitoException(JA_INSCRITA);
        }

        // RS-12: o dono é o usuário da sessão e o status inicial é sempre PENDENTE
        Inscricao inscricao = new Inscricao();
        inscricao.setUsuario(usuarioRepository.getReferenceById(usuarioId));
        inscricao.setOportunidade(oportunidade);
        inscricao.setMensagem(mensagem(request.mensagem()));
        inscricao.setStatus(StatusInscricao.PENDENTE);
        inscricao.setCriadoEm(agora);
        try {
            return InscricaoResponse.de(inscricaoRepository.saveAndFlush(inscricao));
        } catch (DataIntegrityViolationException e) {
            // RS-23: a corrida da inscrição repetida, recusada pela unicidade do banco, é 409 e não 500
            String restricao = e.getCause() instanceof ConstraintViolationException c ? c.getConstraintName() : null;
            if (restricao != null && restricao.contains("uk_inscricao_usuario_oportunidade")) {
                throw new ConflitoException(JA_INSCRITA);
            }
            throw e;
        }
    }

    @Transactional(readOnly = true)
    public Page<InscricaoResponse> listarMinhas(Long oportunidadeId, Long usuarioId, Pageable pageable) {
        // RS-26: o sort do cliente é descartado
        Pageable pagina = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(),
                Sort.by(Sort.Order.desc("criadoEm"), Sort.Order.desc("id")));
        Page<Inscricao> inscricoes = oportunidadeId == null
                ? inscricaoRepository.findByUsuarioId(usuarioId, pagina)
                : inscricaoRepository.findByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId, pagina);
        return inscricoes.map(InscricaoResponse::de);
    }

    @Transactional
    public InscricaoResponse atualizarMensagem(Long id, InscricaoMensagemRequest request, Long usuarioId) {
        Inscricao inscricao = inscricaoDaPessoa(id, usuarioId);
        // o status vem antes da disponibilidade (UC-23)
        if (inscricao.getStatus() != StatusInscricao.PENDENTE) {
            throw new ConflitoException(SO_PENDENTE);
        }
        if (!inscricao.getOportunidade().estaDisponivel()) {
            throw new ConflitoException(INDISPONIVEL);
        }
        inscricao.setMensagem(mensagem(request.mensagem()));
        try {
            Inscricao gravada = inscricaoRepository.save(inscricao);
            inscricaoRepository.flush();
            return InscricaoResponse.de(gravada);
        } catch (OptimisticLockingFailureException e) {
            throw semLinhaAlterada();
        }
    }

    @Transactional
    public void cancelar(Long id, Long usuarioId) {
        Inscricao inscricao = inscricaoDaPessoa(id, usuarioId);
        try {
            inscricaoRepository.delete(inscricao);
            inscricaoRepository.flush();
        } catch (OptimisticLockingFailureException e) {
            throw semLinhaAlterada();
        }
    }

    @Transactional(readOnly = true)
    public InscricoesOportunidadeResponse listarPorOportunidade(Long oportunidadeId, Long usuarioId, Pageable pageable) {
        Oportunidade oportunidade = oportunidadeRepository.findByIdAndRemovidaFalse(oportunidadeId)
                .orElseThrow(() -> new NaoEncontradoException(OPORTUNIDADE_NAO_ENCONTRADA));
        exigirDonaAprovada(oportunidade, usuarioId);
        // RS-26: o sort do cliente é descartado; a ordem é a de chegada
        Pageable pagina = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(),
                Sort.by(Sort.Order.asc("criadoEm"), Sort.Order.asc("id")));
        Page<InscritoResponse> inscritos = inscricaoRepository.findByOportunidadeId(oportunidadeId, pagina)
                .map(InscritoResponse::de);
        long preenchidas = inscricaoRepository.countByOportunidadeIdAndStatus(oportunidadeId, StatusInscricao.ACEITA);
        return InscricoesOportunidadeResponse.de(oportunidade, preenchidas, inscritos);
    }

    @Transactional
    public InscritoResponse alterarStatus(Long id, StatusInscricaoRequest request, Long usuarioId) {
        Inscricao inscricao = inscricaoRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException(INSCRICAO_NAO_ENCONTRADA));
        Oportunidade oportunidade = inscricao.getOportunidade();
        if (oportunidade.isRemovida()) {
            throw new NaoEncontradoException(INSCRICAO_NAO_ENCONTRADA);
        }
        exigirDonaAprovada(oportunidade, usuarioId);
        StatusInscricao novo = StatusInscricao.valueOf(request.status());
        // a contagem só vale quando a inscrição ainda não é aceita: a própria não entra na conta (RF-24 / CA-3)
        if (novo == StatusInscricao.ACEITA && inscricao.getStatus() != StatusInscricao.ACEITA
                && inscricaoRepository.countByOportunidadeIdAndStatus(oportunidade.getId(),
                        StatusInscricao.ACEITA) >= oportunidade.getVagas()) {
            throw new ConflitoException(SEM_VAGA);
        }
        inscricao.setStatus(novo);
        try {
            return InscritoResponse.de(inscricaoRepository.saveAndFlush(inscricao));
        } catch (OptimisticLockingFailureException e) {
            throw semLinhaAlterada();
        }
    }

    /** RS-23: outro pedido apagou a inscrição entre a leitura e a gravação (o UPDATE/DELETE não alterou linha): ela não existe mais. */
    private static NaoEncontradoException semLinhaAlterada() {
        return new NaoEncontradoException(INSCRICAO_NAO_ENCONTRADA);
    }

    /** RS-11, caso c: a inscrição é do usuário da sessão. */
    private Inscricao inscricaoDaPessoa(Long id, Long usuarioId) {
        Inscricao inscricao = inscricaoRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException(INSCRICAO_NAO_ENCONTRADA));
        if (!inscricao.getUsuario().getId().equals(usuarioId)) {
            throw new AcessoNegadoException(ACESSO_NEGADO);
        }
        return inscricao;
    }

    /** RS-11, caso b, e RS-13: a oportunidade é da organização da sessão, e o status dela vem do banco. */
    private static void exigirDonaAprovada(Oportunidade oportunidade, Long usuarioId) {
        if (!oportunidade.pertenceA(usuarioId)) {
            throw new AcessoNegadoException(ACESSO_NEGADO);
        }
        if (oportunidade.getOrganizacao().getStatus() != StatusOrganizacao.APROVADA) {
            throw new AcessoNegadoException(NAO_APROVADA);
        }
    }

    /** RS-16: sem invisíveis, com as quebras de linha; nula quando ausente ou vazia depois de normalizada. */
    private static String mensagem(String bruta) {
        if (bruta == null) {
            return null;
        }
        String limpa = TextoNormalizado.semInvisiveis(bruta);
        return TextoNormalizado.normalizar(limpa).isEmpty() ? null : limpa;
    }
}
