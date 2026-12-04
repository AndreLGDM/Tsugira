package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.sql.SQLIntegrityConstraintViolationException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.dto.InscricaoMensagemRequest;
import br.com.tsugira.dto.InscricaoRequest;
import br.com.tsugira.dto.InscricaoResponse;
import br.com.tsugira.dto.InscricoesOportunidadeResponse;
import br.com.tsugira.dto.InscritoResponse;
import br.com.tsugira.dto.StatusInscricaoRequest;
import br.com.tsugira.exception.AcessoNegadoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.Inscricao;
import br.com.tsugira.model.Modalidade;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.StatusInscricao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.InscricaoRepository;
import br.com.tsugira.repository.OportunidadeRepository;
import br.com.tsugira.repository.UsuarioRepository;

/**
 * Regras de negócio do InscricaoService, sem banco (UC-19 a UC-24; RF-19 a RF-24; RS-11 a RS-14,
 * RS-16, RS-23, RS-26). Os nomes vêm de 06-rastreabilidade.md, seção "Fatia 5: inscrições".
 */
@ExtendWith(MockitoExtension.class)
class InscricaoServiceTest {

    // relógio fixo em 2026-12-01 10:00 (fuso de Brasília)
    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 0);
    private static final Long ID_DA_CIDADA = 9L;
    private static final Long ID_DO_OUTRO_CIDADAO = 10L;
    private static final Long ID_DA_RESPONSAVEL = 7L;
    private static final Long ID_DA_OUTRA_RESPONSAVEL = 8L;
    private static final Long ID_DA_ORGANIZACAO = 30L;
    private static final Long ID_DA_OUTRA_ORGANIZACAO = 31L;
    private static final Long ID_DA_OPORTUNIDADE = 50L;
    private static final Long ID_DA_INSCRICAO = 70L;
    private static final String TITULO = "Curso gratuito de informática básica";
    private static final String LOCAL = "Rua da Aurora, 100 — Boa Vista";
    private static final LocalDateTime INICIO = LocalDateTime.of(2027, 1, 10, 9, 0);

    private static final String MENSAGEM_JA_INSCRITA = "Você já está inscrito nesta oportunidade.";
    private static final String MENSAGEM_ENCERRADA = "As inscrições desta oportunidade estão encerradas.";
    private static final String MENSAGEM_SO_PENDENTE = "A mensagem só pode ser alterada enquanto a inscrição está pendente.";
    private static final String MENSAGEM_INDISPONIVEL = "Esta oportunidade não está mais disponível.";
    private static final String MENSAGEM_SEM_VAGA = "Todas as vagas desta oportunidade já foram preenchidas.";

    @Mock
    private InscricaoRepository inscricaoRepository;

    @Mock
    private OportunidadeRepository oportunidadeRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(AGORA);

    @InjectMocks
    private InscricaoService service;

    // ---------- montagem dos dados (fictícios) ----------

    /** Os campos são os de classes.md; entram por reflexão, sem supor construtor nem setters além dos que já existem. */
    private static Usuario usuario(Long id, Perfil perfil, String nome, String email) {
        Usuario usuario = new Usuario();
        ReflectionTestUtils.setField(usuario, "id", id);
        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setPerfil(perfil);
        usuario.setAtivo(true);
        ReflectionTestUtils.setField(usuario, "dataNascimento", LocalDate.of(1990, 5, 10));
        ReflectionTestUtils.setField(usuario, "senha", "x".repeat(60));
        return usuario;
    }

    private static Usuario cidada() {
        return usuario(ID_DA_CIDADA, Perfil.CIDADAO, "Maria Souza", "maria@exemplo.com");
    }

    private static Usuario outroCidadao() {
        return usuario(ID_DO_OUTRO_CIDADAO, Perfil.CIDADAO, "João Lima", "joao@exemplo.com");
    }

    private static Organizacao organizacao(Long id, Long responsavelId, StatusOrganizacao status) {
        Organizacao organizacao = new Organizacao();
        ReflectionTestUtils.setField(organizacao, "id", id);
        organizacao.setUsuario(usuario(responsavelId, Perfil.ORGANIZACAO, "Responsável Fictícia", "org" + id + "@exemplo.com"));
        organizacao.setNome(id.equals(ID_DA_ORGANIZACAO) ? "Coletivo Travessia" : "Associação Nova Aurora");
        organizacao.setDescricao("Oficinas gratuitas de leitura e escrita.");
        organizacao.setCidade("Recife");
        organizacao.setUf(Uf.PE);
        organizacao.setStatus(status);
        organizacao.setVersao(0L);
        return organizacao;
    }

    private static Organizacao aprovada() {
        return organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, StatusOrganizacao.APROVADA);
    }

    private static Oportunidade oportunidade(Organizacao dona) {
        Oportunidade oportunidade = new Oportunidade();
        Categoria categoria = new Categoria();
        ReflectionTestUtils.setField(categoria, "id", 4L);
        ReflectionTestUtils.setField(categoria, "nome", "Inclusão digital");
        ReflectionTestUtils.setField(oportunidade, "id", ID_DA_OPORTUNIDADE);
        ReflectionTestUtils.setField(oportunidade, "organizacao", dona);
        ReflectionTestUtils.setField(oportunidade, "categoria", categoria);
        ReflectionTestUtils.setField(oportunidade, "titulo", TITULO);
        ReflectionTestUtils.setField(oportunidade, "descricao", "Aulas gratuitas de computador para quem nunca usou um.");
        ReflectionTestUtils.setField(oportunidade, "publicoPrioritario", PublicoPrioritario.PESSOAS_50_MAIS);
        ReflectionTestUtils.setField(oportunidade, "modalidade", Modalidade.PRESENCIAL);
        ReflectionTestUtils.setField(oportunidade, "cidade", "Recife");
        ReflectionTestUtils.setField(oportunidade, "uf", Uf.PE);
        ReflectionTestUtils.setField(oportunidade, "local", LOCAL);
        ReflectionTestUtils.setField(oportunidade, "inicio", INICIO);
        ReflectionTestUtils.setField(oportunidade, "prazo", LocalDate.of(2026, 12, 31));
        ReflectionTestUtils.setField(oportunidade, "vagas", 30);
        ReflectionTestUtils.setField(oportunidade, "removida", false);
        ReflectionTestUtils.setField(oportunidade, "criadaEm", LocalDateTime.of(2026, 11, 20, 9, 0));
        ReflectionTestUtils.setField(oportunidade, "editadaEm", null);
        return oportunidade;
    }

    private static Oportunidade disponivel() {
        return oportunidade(aprovada());
    }

    private static Inscricao inscricao(Long id, Usuario dono, Oportunidade oportunidade, StatusInscricao status, String mensagem,
            LocalDateTime criadoEm) {
        Inscricao inscricao = new Inscricao();
        ReflectionTestUtils.setField(inscricao, "id", id);
        ReflectionTestUtils.setField(inscricao, "usuario", dono);
        ReflectionTestUtils.setField(inscricao, "oportunidade", oportunidade);
        ReflectionTestUtils.setField(inscricao, "mensagem", mensagem);
        ReflectionTestUtils.setField(inscricao, "status", status);
        ReflectionTestUtils.setField(inscricao, "criadoEm", criadoEm);
        return inscricao;
    }

    private static Inscricao daCidada(Oportunidade oportunidade, StatusInscricao status) {
        return inscricao(ID_DA_INSCRICAO, cidada(), oportunidade, status, "Tenho interesse no turno da manhã.",
                LocalDateTime.of(2026, 11, 28, 10, 0));
    }

    private static Object campo(Object objeto, String nome) {
        return ReflectionTestUtils.getField(objeto, nome);
    }

    /** O caminho de criar até a gravação: oportunidade disponível e aberta, sem inscrição anterior. */
    private void criarChegaAGravar() {
        when(oportunidadeRepository.findByIdAndRemovidaFalseAndOrganizacaoStatus(ID_DA_OPORTUNIDADE, StatusOrganizacao.APROVADA))
                .thenReturn(Optional.of(disponivel()));
        lenient().when(inscricaoRepository.existsByUsuarioIdAndOportunidadeId(ID_DA_CIDADA, ID_DA_OPORTUNIDADE)).thenReturn(false);
        lenient().when(usuarioRepository.getReferenceById(ID_DA_CIDADA)).thenReturn(cidada());
        lenient().when(inscricaoRepository.saveAndFlush(any(Inscricao.class))).thenAnswer(chamada -> {
            Inscricao gravada = chamada.getArgument(0);
            ReflectionTestUtils.setField(gravada, "id", ID_DA_INSCRICAO);
            return gravada;
        });
    }

    private Inscricao inscricaoGravadaNaCriacao() {
        ArgumentCaptor<Inscricao> gravada = ArgumentCaptor.forClass(Inscricao.class);
        verify(inscricaoRepository).saveAndFlush(gravada.capture());
        return gravada.getValue();
    }

    private Inscricao inscricaoGravadaNaEdicao() {
        ArgumentCaptor<Inscricao> gravada = ArgumentCaptor.forClass(Inscricao.class);
        verify(inscricaoRepository).save(gravada.capture());
        return gravada.getValue();
    }

    /** A recusa da unicidade como o Spring a entrega com o MySQL 8 e o Hibernate 7 (o mesmo formato do OportunidadeServiceTest). */
    private static DataIntegrityViolationException recusaDaInscricaoRepetida() {
        String restricao = "inscricao.uk_inscricao_usuario_oportunidade";
        String mensagemDoBanco = "Duplicate entry '9-50' for key '" + restricao + "'";
        String comando = "could not execute statement [" + mensagemDoBanco + "] [insert into inscricao (...) values (...)]";
        org.hibernate.exception.ConstraintViolationException causa = new org.hibernate.exception.ConstraintViolationException(
                comando, new SQLIntegrityConstraintViolationException(mensagemDoBanco, "23000", 1062),
                org.hibernate.exception.ConstraintViolationException.ConstraintKind.UNIQUE, restricao);
        return new DataIntegrityViolationException(comando + "; constraint [" + restricao + "]", causa);
    }

    // ---------- criar (UC-21) ----------

    @Test
    @DisplayName("RF-19 / CA-1, RS-12: inscrever-se grava a inscrição PENDENTE do usuário da sessão com saveAndFlush e devolve a resposta")
    void criar_deveGravarInscricaoPendenteDoUsuarioDaSessao() {
        criarChegaAGravar();

        InscricaoResponse resposta = service.criar(new InscricaoRequest(ID_DA_OPORTUNIDADE, "Tenho interesse no turno da manhã."),
                ID_DA_CIDADA);

        Inscricao gravada = inscricaoGravadaNaCriacao();
        assertThat(((Usuario) campo(gravada, "usuario")).getId()).isEqualTo(ID_DA_CIDADA);
        assertThat(((Oportunidade) campo(gravada, "oportunidade")).getId()).isEqualTo(ID_DA_OPORTUNIDADE);
        assertThat(campo(gravada, "status")).isEqualTo(StatusInscricao.PENDENTE);
        assertThat(campo(gravada, "criadoEm")).isNotNull();
        assertThat(resposta.id()).isEqualTo(ID_DA_INSCRICAO);
        assertThat(resposta.status()).isEqualTo(StatusInscricao.PENDENTE);
        assertThat(resposta.oportunidadeId()).isEqualTo(ID_DA_OPORTUNIDADE);
        assertThat(resposta.oportunidadeTitulo()).isEqualTo(TITULO);
        assertThat(resposta.organizacaoNome()).isEqualTo("Coletivo Travessia");
        assertThat(resposta.mensagem()).isEqualTo("Tenho interesse no turno da manhã.");
        assertThat(resposta.oportunidadeDisponivel()).isTrue();
    }

    @Test
    @DisplayName("RF-19 / CA-2: quem já está inscrito recebe conflito e nada é gravado")
    void criar_deveLancarConflito_quandoJaInscrita() {
        criarChegaAGravar();
        when(inscricaoRepository.existsByUsuarioIdAndOportunidadeId(ID_DA_CIDADA, ID_DA_OPORTUNIDADE)).thenReturn(true);

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.criar(new InscricaoRequest(ID_DA_OPORTUNIDADE, null), ID_DA_CIDADA));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_JA_INSCRITA);
        verify(inscricaoRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RS-23, RF-19 / CA-2: a corrida da inscrição repetida, recusada pela unicidade do banco, vira conflito, não erro interno")
    void criar_deveLancarConflito_quandoOBancoRecusaAInscricaoRepetida() {
        criarChegaAGravar();
        when(inscricaoRepository.saveAndFlush(any(Inscricao.class))).thenThrow(recusaDaInscricaoRepetida());

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.criar(new InscricaoRequest(ID_DA_OPORTUNIDADE, null), ID_DA_CIDADA));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_JA_INSCRITA);
    }

    @Test
    @DisplayName("RF-19 / CA-4: oportunidade com o prazo vencido recebe conflito de inscrições encerradas e nada é gravado")
    void criar_deveLancarConflito_quandoPrazoPassou() {
        Oportunidade encerrada = disponivel();
        ReflectionTestUtils.setField(encerrada, "prazo", AGORA.toLocalDate().minusDays(1));
        when(oportunidadeRepository.findByIdAndRemovidaFalseAndOrganizacaoStatus(ID_DA_OPORTUNIDADE, StatusOrganizacao.APROVADA))
                .thenReturn(Optional.of(encerrada));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.criar(new InscricaoRequest(ID_DA_OPORTUNIDADE, null), ID_DA_CIDADA));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_ENCERRADA);
        verify(inscricaoRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-19 / CA-5, RS-14: oportunidade removida, de organização não aprovada ou inexistente lança não encontrado e nada é gravado")
    void criar_deveLancarNaoEncontrado_quandoOportunidadeIndisponivel() {
        when(oportunidadeRepository.findByIdAndRemovidaFalseAndOrganizacaoStatus(ID_DA_OPORTUNIDADE, StatusOrganizacao.APROVADA))
                .thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class,
                () -> service.criar(new InscricaoRequest(ID_DA_OPORTUNIDADE, null), ID_DA_CIDADA));

        verify(inscricaoRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RS-16: a mensagem da inscrição é gravada sem caracteres invisíveis e mantém as quebras de linha (RF-19 / CA-13)")
    void criar_deveGravarMensagemSemInvisiveisMantendoQuebrasDeLinha() {
        criarChegaAGravar();

        InscricaoResponse resposta = service.criar(
                new InscricaoRequest(ID_DA_OPORTUNIDADE, "Tenho interesse‮.\nPosso de manhã​."), ID_DA_CIDADA);

        assertThat(campo(inscricaoGravadaNaCriacao(), "mensagem")).isEqualTo("Tenho interesse.\nPosso de manhã.");
        assertThat(resposta.mensagem()).isEqualTo("Tenho interesse.\nPosso de manhã.");
    }

    @ParameterizedTest(name = "[{index}] mensagem {0}")
    @MethodSource("mensagensVazias")
    @DisplayName("RS-16: mensagem ausente, só de espaços ou só de invisíveis é gravada nula, na inscrição e na edição (RF-19 / CA-13)")
    void criarEAtualizar_devemGravarMensagemNula_quandoVazia(String descricao, String mensagem) {
        criarChegaAGravar();
        service.criar(new InscricaoRequest(ID_DA_OPORTUNIDADE, mensagem), ID_DA_CIDADA);
        assertThat(campo(inscricaoGravadaNaCriacao(), "mensagem")).isNull();

        Inscricao existente = daCidada(disponivel(), StatusInscricao.PENDENTE);
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(existente));
        when(inscricaoRepository.save(any(Inscricao.class))).thenAnswer(chamada -> chamada.getArgument(0));

        InscricaoResponse resposta = service.atualizarMensagem(ID_DA_INSCRICAO, new InscricaoMensagemRequest(mensagem), ID_DA_CIDADA);

        assertThat(campo(inscricaoGravadaNaEdicao(), "mensagem")).isNull();
        assertThat(resposta.mensagem()).isNull();
    }

    static Stream<Arguments> mensagensVazias() {
        return Stream.of(
                Arguments.of("ausente", null),
                Arguments.of("vazia", ""),
                Arguments.of("só de espaços, tabulação e quebra de linha", "   \t\n  "),
                Arguments.of("só de invisíveis", "​‮﻿"));
    }

    // ---------- listarMinhas (UC-22) ----------

    @Test
    @DisplayName("RS-26, RF-20 / CA-9: o sort do cliente é descartado e a ordem é criadoEm decrescente, id decrescente")
    void listarMinhas_deveDescartarOSortDoClienteEFixarAOrdemMaisRecentePrimeiro() {
        when(inscricaoRepository.findByUsuarioId(eq(ID_DA_CIDADA), any(Pageable.class))).thenReturn(new PageImpl<>(List.of()));
        when(inscricaoRepository.findByUsuarioIdAndOportunidadeId(eq(ID_DA_CIDADA), eq(ID_DA_OPORTUNIDADE), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of()));

        service.listarMinhas(null, ID_DA_CIDADA, PageRequest.of(1, 20, Sort.by("mensagem")));
        service.listarMinhas(ID_DA_OPORTUNIDADE, ID_DA_CIDADA, PageRequest.of(0, 5, Sort.by(Sort.Order.asc("criadoEm"))));

        Sort esperada = Sort.by(Sort.Order.desc("criadoEm"), Sort.Order.desc("id"));
        ArgumentCaptor<Pageable> semFiltro = ArgumentCaptor.forClass(Pageable.class);
        verify(inscricaoRepository).findByUsuarioId(eq(ID_DA_CIDADA), semFiltro.capture());
        assertThat(semFiltro.getValue().getPageNumber()).isEqualTo(1);
        assertThat(semFiltro.getValue().getPageSize()).isEqualTo(20);
        assertThat(semFiltro.getValue().getSort()).isEqualTo(esperada);
        ArgumentCaptor<Pageable> comFiltro = ArgumentCaptor.forClass(Pageable.class);
        verify(inscricaoRepository).findByUsuarioIdAndOportunidadeId(eq(ID_DA_CIDADA), eq(ID_DA_OPORTUNIDADE), comFiltro.capture());
        assertThat(comFiltro.getValue().getPageSize()).isEqualTo(5);
        assertThat(comFiltro.getValue().getSort()).isEqualTo(esperada);
    }

    @Test
    @DisplayName("RS-11, RF-20 / CA-1, RF-16 / CA-3: a lista própria consulta só o usuário da sessão, com ou sem o filtro da oportunidade")
    void listarMinhas_deveConsultarSoOUsuarioDaSessao() {
        Inscricao propria = daCidada(disponivel(), StatusInscricao.PENDENTE);
        when(inscricaoRepository.findByUsuarioId(eq(ID_DA_CIDADA), any(Pageable.class))).thenReturn(new PageImpl<>(List.of(propria)));
        when(inscricaoRepository.findByUsuarioIdAndOportunidadeId(eq(ID_DA_CIDADA), eq(ID_DA_OPORTUNIDADE), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(propria)));

        Page<InscricaoResponse> todas = service.listarMinhas(null, ID_DA_CIDADA, PageRequest.of(0, 20));
        Page<InscricaoResponse> daOportunidade = service.listarMinhas(ID_DA_OPORTUNIDADE, ID_DA_CIDADA, PageRequest.of(0, 20));

        assertThat(todas.getContent()).extracting(InscricaoResponse::id).containsExactly(ID_DA_INSCRICAO);
        assertThat(daOportunidade.getContent()).extracting(InscricaoResponse::id).containsExactly(ID_DA_INSCRICAO);
        verify(inscricaoRepository, never()).findByUsuarioId(eq(ID_DO_OUTRO_CIDADAO), any(Pageable.class));
        InscricaoResponse item = todas.getContent().get(0);
        assertThat(item.oportunidadeTitulo()).isEqualTo(TITULO);
        assertThat(item.organizacaoNome()).isEqualTo("Coletivo Travessia");
        assertThat(item.criadoEm()).isEqualTo(LocalDateTime.of(2026, 11, 28, 10, 0));
        assertThat(item.status()).isEqualTo(StatusInscricao.PENDENTE);
        assertThat(item.mensagem()).isEqualTo("Tenho interesse no turno da manhã.");
    }

    static Stream<Arguments> indisponiveisEmCadaStatus() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (StatusInscricao status : StatusInscricao.values()) {
            casos.add(Arguments.of("removida", status));
            casos.add(Arguments.of("organização PENDENTE", status));
            casos.add(Arguments.of("organização REJEITADA", status));
        }
        return casos.build();
    }

    @ParameterizedTest(name = "oportunidade {0}, inscrição {1}")
    @MethodSource("indisponiveisEmCadaStatus")
    @DisplayName("RS-14, RS-22: com a oportunidade removida ou de organização não aprovada, a inscrição vem com início, local, modalidade e editadaEm nulos, em qualquer status (RF-20 / CA-3)")
    void listarMinhas_deveOcultarLocalInicioModalidadeEEdicao_quandoOportunidadeIndisponivel(String motivo, StatusInscricao status) {
        Oportunidade oportunidade = switch (motivo) {
            case "removida" -> disponivel();
            case "organização PENDENTE" -> oportunidade(organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, StatusOrganizacao.PENDENTE));
            default -> oportunidade(organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, StatusOrganizacao.REJEITADA));
        };
        if ("removida".equals(motivo)) {
            ReflectionTestUtils.setField(oportunidade, "removida", true);
        }
        ReflectionTestUtils.setField(oportunidade, "editadaEm", LocalDateTime.of(2026, 11, 30, 8, 0));
        when(inscricaoRepository.findByUsuarioId(eq(ID_DA_CIDADA), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(daCidada(oportunidade, status))));

        InscricaoResponse item = service.listarMinhas(null, ID_DA_CIDADA, PageRequest.of(0, 20)).getContent().get(0);

        assertThat(item.oportunidadeDisponivel()).isFalse();
        assertThat(item.oportunidadeInicio()).isNull();
        assertThat(item.oportunidadeLocal()).isNull();
        assertThat(item.oportunidadeModalidade()).isNull();
        assertThat(item.oportunidadeEditadaEm()).isNull();
        assertThat(item.oportunidadeTitulo()).isEqualTo(TITULO);
        assertThat(item.organizacaoNome()).isEqualTo("Coletivo Travessia");
        assertThat(item.status()).isEqualTo(status);
    }

    @Test
    @DisplayName("RF-20 / CA-7, RS-48: a inscrição traz oportunidadeEditadaEm da oportunidade disponível, e nulo na nunca editada")
    void listarMinhas_deveTrazerAEdicaoDaOportunidadeDisponivel() {
        Oportunidade editada = disponivel();
        ReflectionTestUtils.setField(editada, "editadaEm", LocalDateTime.of(2026, 12, 3, 15, 30));
        Oportunidade nuncaEditada = disponivel();
        ReflectionTestUtils.setField(nuncaEditada, "id", ID_DA_OPORTUNIDADE + 1);
        when(inscricaoRepository.findByUsuarioId(eq(ID_DA_CIDADA), any(Pageable.class))).thenReturn(new PageImpl<>(List.of(
                daCidada(editada, StatusInscricao.ACEITA),
                inscricao(ID_DA_INSCRICAO + 1, cidada(), nuncaEditada, StatusInscricao.PENDENTE, null, LocalDateTime.of(2026, 11, 27, 9, 0)))));

        List<InscricaoResponse> itens = service.listarMinhas(null, ID_DA_CIDADA, PageRequest.of(0, 20)).getContent();

        assertThat(itens.get(0).oportunidadeEditadaEm()).isEqualTo(LocalDateTime.of(2026, 12, 3, 15, 30));
        assertThat(itens.get(1).oportunidadeEditadaEm()).isNull();
    }

    @Test
    @DisplayName("RF-20 / CA-5: a inscrição em oportunidade disponível traz o início, o local e a modalidade")
    void listarMinhas_deveTrazerInicioLocalEModalidade_quandoOportunidadeDisponivel() {
        when(inscricaoRepository.findByUsuarioId(eq(ID_DA_CIDADA), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(daCidada(disponivel(), StatusInscricao.ACEITA))));

        InscricaoResponse item = service.listarMinhas(null, ID_DA_CIDADA, PageRequest.of(0, 20)).getContent().get(0);

        assertThat(item.oportunidadeDisponivel()).isTrue();
        assertThat(item.oportunidadeInicio()).isEqualTo(INICIO);
        assertThat(item.oportunidadeLocal()).isEqualTo(LOCAL);
        assertThat(item.oportunidadeModalidade()).isEqualTo(Modalidade.PRESENCIAL);
    }

    // ---------- atualizarMensagem (UC-23) ----------

    @Test
    @DisplayName("RF-21 / CA-1: a inscrição própria PENDENTE em oportunidade disponível grava a nova mensagem com save")
    void atualizarMensagem_deveGravarANovaMensagem() {
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(daCidada(disponivel(), StatusInscricao.PENDENTE)));
        when(inscricaoRepository.save(any(Inscricao.class))).thenAnswer(chamada -> chamada.getArgument(0));

        InscricaoResponse resposta = service.atualizarMensagem(ID_DA_INSCRICAO,
                new InscricaoMensagemRequest("Posso participar à tarde."), ID_DA_CIDADA);

        Inscricao gravada = inscricaoGravadaNaEdicao();
        assertThat(campo(gravada, "mensagem")).isEqualTo("Posso participar à tarde.");
        assertThat(campo(gravada, "status")).isEqualTo(StatusInscricao.PENDENTE);
        assertThat(resposta.mensagem()).isEqualTo("Posso participar à tarde.");
    }

    @Test
    @DisplayName("RF-21 / CA-1: a oportunidade encerrada pelo prazo continua disponível e não impede editar a mensagem")
    void atualizarMensagem_deveGravar_quandoOportunidadeEncerradaPeloPrazo() {
        Oportunidade encerrada = disponivel();
        ReflectionTestUtils.setField(encerrada, "prazo", AGORA.toLocalDate().minusDays(3));
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(daCidada(encerrada, StatusInscricao.PENDENTE)));
        when(inscricaoRepository.save(any(Inscricao.class))).thenAnswer(chamada -> chamada.getArgument(0));

        service.atualizarMensagem(ID_DA_INSCRICAO, new InscricaoMensagemRequest("Posso participar à tarde."), ID_DA_CIDADA);

        assertThat(campo(inscricaoGravadaNaEdicao(), "mensagem")).isEqualTo("Posso participar à tarde.");
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(value = StatusInscricao.class, names = {"ACEITA", "RECUSADA"})
    @DisplayName("RF-21 / CA-2: inscrição ACEITA ou RECUSADA não muda a mensagem, também em oportunidade indisponível (o status vem antes)")
    void atualizarMensagem_deveLancarConflito_quandoNaoPendente(StatusInscricao status) {
        Inscricao decidida = daCidada(disponivel(), status);
        Oportunidade removida = disponivel();
        ReflectionTestUtils.setField(removida, "removida", true);
        Inscricao decididaEmIndisponivel = daCidada(removida, status);
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(decidida), Optional.of(decididaEmIndisponivel));

        for (int vez = 0; vez < 2; vez++) {
            ConflitoException erro = assertThrows(ConflitoException.class, () -> service.atualizarMensagem(ID_DA_INSCRICAO,
                    new InscricaoMensagemRequest("Posso participar à tarde."), ID_DA_CIDADA));
            assertThat(erro.getMessage()).isEqualTo(MENSAGEM_SO_PENDENTE);
        }
        assertThat(campo(decidida, "mensagem")).isEqualTo("Tenho interesse no turno da manhã.");
        verify(inscricaoRepository, never()).save(any());
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"removida", "organização PENDENTE", "organização REJEITADA"})
    @DisplayName("RF-21 / CA-4: inscrição PENDENTE em oportunidade indisponível recebe conflito e a mensagem não muda")
    void atualizarMensagem_deveLancarConflito_quandoOportunidadeIndisponivel(String motivo) {
        Oportunidade oportunidade = switch (motivo) {
            case "removida" -> disponivel();
            case "organização PENDENTE" -> oportunidade(organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, StatusOrganizacao.PENDENTE));
            default -> oportunidade(organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, StatusOrganizacao.REJEITADA));
        };
        if ("removida".equals(motivo)) {
            ReflectionTestUtils.setField(oportunidade, "removida", true);
        }
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(daCidada(oportunidade, StatusInscricao.PENDENTE)));

        ConflitoException erro = assertThrows(ConflitoException.class, () -> service.atualizarMensagem(ID_DA_INSCRICAO,
                new InscricaoMensagemRequest("Posso participar à tarde."), ID_DA_CIDADA));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_INDISPONIVEL);
        verify(inscricaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RS-11: lança AcessoNegadoException quando a inscrição é de outra pessoa, e a mensagem não muda (RF-21 / CA-5)")
    void atualizarMensagem_deveNegar_quandoInscricaoDeOutraPessoa() {
        Inscricao deOutro = inscricao(ID_DA_INSCRICAO, outroCidadao(), disponivel(), StatusInscricao.PENDENTE, "Mensagem do João.",
                LocalDateTime.of(2026, 11, 28, 10, 0));
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(deOutro));

        assertThrows(AcessoNegadoException.class, () -> service.atualizarMensagem(ID_DA_INSCRICAO,
                new InscricaoMensagemRequest("Posso participar à tarde."), ID_DA_CIDADA));

        assertThat(campo(deOutro, "mensagem")).isEqualTo("Mensagem do João.");
        verify(inscricaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-21 / CA-6: inscrição inexistente lança não encontrado e nada é gravado")
    void atualizarMensagem_deveLancarNaoEncontrado_quandoInscricaoInexistente() {
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class, () -> service.atualizarMensagem(ID_DA_INSCRICAO,
                new InscricaoMensagemRequest("Posso participar à tarde."), ID_DA_CIDADA));

        verify(inscricaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RS-23, RF-21 / CA-6: a mensagem editada enquanto a inscrição é cancelada (o UPDATE não altera linha) vira NaoEncontradoException, não conflito")
    void atualizarMensagem_deveLancarNaoEncontrado_quandoCanceladaEntreALeituraEAGravacao() {
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(daCidada(disponivel(), StatusInscricao.PENDENTE)));
        // o Spring Data JPA entrega o UPDATE sem linha como ObjectOptimisticLockingFailureException, na gravação ou no flush
        ObjectOptimisticLockingFailureException semLinha = new ObjectOptimisticLockingFailureException(Inscricao.class, ID_DA_INSCRICAO);
        lenient().when(inscricaoRepository.save(any(Inscricao.class))).thenThrow(semLinha);
        lenient().when(inscricaoRepository.saveAndFlush(any(Inscricao.class))).thenThrow(semLinha);
        lenient().doThrow(semLinha).when(inscricaoRepository).flush();

        NaoEncontradoException erro = assertThrows(NaoEncontradoException.class, () -> service.atualizarMensagem(ID_DA_INSCRICAO,
                new InscricaoMensagemRequest("Posso participar à tarde."), ID_DA_CIDADA));

        assertThat(erro.getMessage()).isEqualTo("Inscrição não encontrada.");
    }

    // ---------- cancelar (UC-24) ----------

    static Stream<Arguments> inscricoesQuePodemSerCanceladas() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (StatusInscricao status : StatusInscricao.values()) {
            casos.add(Arguments.of(status, true));
            casos.add(Arguments.of(status, false));
        }
        return casos.build();
    }

    @ParameterizedTest(name = "status {0}, oportunidade disponível: {1}")
    @MethodSource("inscricoesQuePodemSerCanceladas")
    @DisplayName("RF-22 / CA-1: cancelar apaga a inscrição própria, em qualquer status e com a oportunidade disponível ou não")
    void cancelar_deveApagarAInscricaoPropria(StatusInscricao status, boolean oportunidadeDisponivel) {
        Oportunidade oportunidade = disponivel();
        ReflectionTestUtils.setField(oportunidade, "removida", !oportunidadeDisponivel);
        Inscricao propria = daCidada(oportunidade, status);
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(propria));

        service.cancelar(ID_DA_INSCRICAO, ID_DA_CIDADA);

        verify(inscricaoRepository).delete(propria);
    }

    @Test
    @DisplayName("RS-11: lança AcessoNegadoException quando a inscrição é de outra pessoa, e ela continua existindo (RF-22 / CA-4)")
    void cancelar_deveNegar_quandoInscricaoDeOutraPessoa() {
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(inscricao(ID_DA_INSCRICAO, outroCidadao(),
                disponivel(), StatusInscricao.PENDENTE, null, LocalDateTime.of(2026, 11, 28, 10, 0))));

        assertThrows(AcessoNegadoException.class, () -> service.cancelar(ID_DA_INSCRICAO, ID_DA_CIDADA));

        verify(inscricaoRepository, never()).delete(any());
        verify(inscricaoRepository, never()).deleteById(anyLong());
    }

    @Test
    @DisplayName("RF-22 / CA-5: cancelar inscrição inexistente lança não encontrado")
    void cancelar_deveLancarNaoEncontrado_quandoInscricaoInexistente() {
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class, () -> service.cancelar(ID_DA_INSCRICAO, ID_DA_CIDADA));

        verify(inscricaoRepository, never()).delete(any());
    }

    @Test
    @DisplayName("RS-23, RF-22 / CA-5, CA-8: o segundo cancelamento simultâneo (o DELETE não apaga linha) vira NaoEncontradoException, não conflito")
    void cancelar_deveLancarNaoEncontrado_quandoCanceladaAoMesmoTempoPorOutroPedido() {
        Inscricao propria = daCidada(disponivel(), StatusInscricao.PENDENTE);
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(propria));
        // o Spring Data JPA entrega o DELETE sem linha como ObjectOptimisticLockingFailureException, na remoção ou no flush
        ObjectOptimisticLockingFailureException semLinha = new ObjectOptimisticLockingFailureException(Inscricao.class, ID_DA_INSCRICAO);
        lenient().doThrow(semLinha).when(inscricaoRepository).delete(propria);
        lenient().doThrow(semLinha).when(inscricaoRepository).flush();

        NaoEncontradoException erro = assertThrows(NaoEncontradoException.class, () -> service.cancelar(ID_DA_INSCRICAO, ID_DA_CIDADA));

        assertThat(erro.getMessage()).isEqualTo("Inscrição não encontrada.");
    }

    // ---------- listarPorOportunidade (UC-19) ----------

    private void oportunidadeDaSessao(Oportunidade oportunidade) {
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(oportunidade));
    }

    @Test
    @DisplayName("RF-23 / CA-1: a organização dona aprovada recebe de cada inscrito nome, e-mail, mensagem, data e status")
    void listarPorOportunidade_deveTrazerOsInscritos() {
        Oportunidade oportunidade = disponivel();
        oportunidadeDaSessao(oportunidade);
        when(inscricaoRepository.findByOportunidadeId(eq(ID_DA_OPORTUNIDADE), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(daCidada(oportunidade, StatusInscricao.PENDENTE))));
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(0L);

        InscricoesOportunidadeResponse resposta = service.listarPorOportunidade(ID_DA_OPORTUNIDADE, ID_DA_RESPONSAVEL,
                PageRequest.of(0, 20));

        InscritoResponse inscrito = resposta.inscricoes().conteudo().get(0);
        assertThat(inscrito.id()).isEqualTo(ID_DA_INSCRICAO);
        assertThat(inscrito.nome()).isEqualTo("Maria Souza");
        assertThat(inscrito.email()).isEqualTo("maria@exemplo.com");
        assertThat(inscrito.mensagem()).isEqualTo("Tenho interesse no turno da manhã.");
        assertThat(inscrito.status()).isEqualTo(StatusInscricao.PENDENTE);
        assertThat(inscrito.criadoEm()).isEqualTo(LocalDateTime.of(2026, 11, 28, 10, 0));
    }

    @Test
    @DisplayName("RF-23 / CA-6: a lista de inscritos traz vagas e vagasPreenchidas, que conta todas as aceitas da oportunidade, não só as da página")
    void listarPorOportunidade_deveTrazerVagasEVagasPreenchidasDaOportunidadeInteira() {
        Oportunidade oportunidade = disponivel();
        oportunidadeDaSessao(oportunidade);
        // a página só tem uma inscrição, pendente; a contagem diz 7 aceitas na oportunidade
        when(inscricaoRepository.findByOportunidadeId(eq(ID_DA_OPORTUNIDADE), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(daCidada(oportunidade, StatusInscricao.PENDENTE)), PageRequest.of(2, 1), 12));
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(7L);

        InscricoesOportunidadeResponse resposta = service.listarPorOportunidade(ID_DA_OPORTUNIDADE, ID_DA_RESPONSAVEL,
                PageRequest.of(2, 1));

        assertThat(resposta.vagas()).isEqualTo(30);
        assertThat(resposta.vagasPreenchidas()).isEqualTo(7L);
        assertThat(resposta.inscricoes().conteudo()).hasSize(1);
        assertThat(resposta.inscricoes().totalElementos()).isEqualTo(12L);
        assertThat(resposta.inscricoes().pagina()).isEqualTo(2);
    }

    @Test
    @DisplayName("RF-23 / CA-6: sem inscrições, vagasPreenchidas é zero e a página vem vazia")
    void listarPorOportunidade_deveTrazerZero_quandoSemInscricoes() {
        oportunidadeDaSessao(disponivel());
        when(inscricaoRepository.findByOportunidadeId(eq(ID_DA_OPORTUNIDADE), any(Pageable.class))).thenReturn(new PageImpl<>(List.of()));
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(0L);

        InscricoesOportunidadeResponse resposta = service.listarPorOportunidade(ID_DA_OPORTUNIDADE, ID_DA_RESPONSAVEL,
                PageRequest.of(0, 20));

        assertThat(resposta.vagas()).isEqualTo(30);
        assertThat(resposta.vagasPreenchidas()).isZero();
        assertThat(resposta.inscricoes().conteudo()).isEmpty();
        assertThat(resposta.inscricoes().totalElementos()).isZero();
    }

    @Test
    @DisplayName("RS-26, RF-23 / CA-7: o sort do cliente é descartado e a ordem é criadoEm crescente, id crescente")
    void listarPorOportunidade_deveDescartarOSortDoClienteEFixarAOrdemDeChegada() {
        oportunidadeDaSessao(disponivel());
        when(inscricaoRepository.findByOportunidadeId(eq(ID_DA_OPORTUNIDADE), any(Pageable.class))).thenReturn(new PageImpl<>(List.of()));

        service.listarPorOportunidade(ID_DA_OPORTUNIDADE, ID_DA_RESPONSAVEL, PageRequest.of(1, 20, Sort.by(Sort.Order.desc("status"))));

        ArgumentCaptor<Pageable> pedida = ArgumentCaptor.forClass(Pageable.class);
        verify(inscricaoRepository).findByOportunidadeId(eq(ID_DA_OPORTUNIDADE), pedida.capture());
        assertThat(pedida.getValue().getPageNumber()).isEqualTo(1);
        assertThat(pedida.getValue().getPageSize()).isEqualTo(20);
        assertThat(pedida.getValue().getSort()).isEqualTo(Sort.by(Sort.Order.asc("criadoEm"), Sort.Order.asc("id")));
    }

    @Test
    @DisplayName("RS-11: lança AcessoNegadoException quando a oportunidade é de outra organização, sem consultar os inscritos (RF-23 / CA-2)")
    void listarPorOportunidade_deveNegar_quandoOportunidadeDeOutraOrganizacao() {
        oportunidadeDaSessao(oportunidade(organizacao(ID_DA_OUTRA_ORGANIZACAO, ID_DA_OUTRA_RESPONSAVEL, StatusOrganizacao.APROVADA)));

        assertThrows(AcessoNegadoException.class,
                () -> service.listarPorOportunidade(ID_DA_OPORTUNIDADE, ID_DA_RESPONSAVEL, PageRequest.of(0, 20)));

        verify(inscricaoRepository, never()).findByOportunidadeId(anyLong(), any(Pageable.class));
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(value = StatusOrganizacao.class, names = {"PENDENTE", "REJEITADA"})
    @DisplayName("RS-13: organização dona PENDENTE ou REJEITADA não lê os inscritos, nem os das oportunidades que publicou antes (RF-23 / CA-4)")
    void listarPorOportunidade_deveNegar_quandoOrganizacaoNaoAprovada(StatusOrganizacao status) {
        oportunidadeDaSessao(oportunidade(organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, status)));

        assertThrows(AcessoNegadoException.class,
                () -> service.listarPorOportunidade(ID_DA_OPORTUNIDADE, ID_DA_RESPONSAVEL, PageRequest.of(0, 20)));

        verify(inscricaoRepository, never()).findByOportunidadeId(anyLong(), any(Pageable.class));
    }

    @Test
    @DisplayName("RF-23 / CA-5: oportunidade removida ou inexistente lança não encontrado, sem consultar os inscritos")
    void listarPorOportunidade_deveLancarNaoEncontrado_quandoRemovidaOuInexistente() {
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class,
                () -> service.listarPorOportunidade(ID_DA_OPORTUNIDADE, ID_DA_RESPONSAVEL, PageRequest.of(0, 20)));

        verify(inscricaoRepository, never()).findByOportunidadeId(anyLong(), any(Pageable.class));
    }

    // ---------- alterarStatus (UC-20) ----------

    /** A inscrição da cidadã, numa oportunidade da organização da sessão, com o número de vagas e de aceitas pedido. */
    private Inscricao alterarEncontra(StatusInscricao status, int vagas, long aceitas) {
        Oportunidade oportunidade = disponivel();
        ReflectionTestUtils.setField(oportunidade, "vagas", vagas);
        Inscricao inscricao = daCidada(oportunidade, status);
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(inscricao));
        lenient().when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(aceitas);
        lenient().when(inscricaoRepository.saveAndFlush(any(Inscricao.class))).thenAnswer(chamada -> chamada.getArgument(0));
        return inscricao;
    }

    @Test
    @DisplayName("RF-24 / CA-1: aceitar a inscrição PENDENTE com vaga livre grava ACEITA com saveAndFlush e devolve o inscrito")
    void alterarStatus_deveAceitar_quandoHaVagaLivre() {
        alterarEncontra(StatusInscricao.PENDENTE, 30, 29);

        InscritoResponse resposta = service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest("ACEITA"), ID_DA_RESPONSAVEL);

        ArgumentCaptor<Inscricao> gravada = ArgumentCaptor.forClass(Inscricao.class);
        verify(inscricaoRepository).saveAndFlush(gravada.capture());
        assertThat(campo(gravada.getValue(), "status")).isEqualTo(StatusInscricao.ACEITA);
        assertThat(resposta.status()).isEqualTo(StatusInscricao.ACEITA);
        assertThat(resposta.nome()).isEqualTo("Maria Souza");
        assertThat(resposta.email()).isEqualTo("maria@exemplo.com");
    }

    @ParameterizedTest(name = "de {0} para {1}")
    @MethodSource("trocasDeDecisao")
    @DisplayName("RF-24 / CA-2, CA-4: recusar a PENDENTE e trocar ACEITA por RECUSADA e o contrário são gravados")
    void alterarStatus_deveGravarATrocaDeDecisao(StatusInscricao de, StatusInscricao para) {
        alterarEncontra(de, 30, 1);

        InscritoResponse resposta = service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest(para.name()), ID_DA_RESPONSAVEL);

        ArgumentCaptor<Inscricao> gravada = ArgumentCaptor.forClass(Inscricao.class);
        verify(inscricaoRepository).saveAndFlush(gravada.capture());
        assertThat(campo(gravada.getValue(), "status")).isEqualTo(para);
        assertThat(resposta.status()).isEqualTo(para);
    }

    static Stream<Arguments> trocasDeDecisao() {
        return Stream.of(
                Arguments.of(StatusInscricao.PENDENTE, StatusInscricao.RECUSADA),
                Arguments.of(StatusInscricao.ACEITA, StatusInscricao.RECUSADA),
                Arguments.of(StatusInscricao.RECUSADA, StatusInscricao.ACEITA));
    }

    @Test
    @DisplayName("RF-24 / CA-3: aceitar com todas as vagas preenchidas lança conflito e a inscrição continua PENDENTE")
    void alterarStatus_deveLancarConflito_quandoNaoHaVagaLivre() {
        Inscricao inscricao = alterarEncontra(StatusInscricao.PENDENTE, 1, 1);

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest("ACEITA"), ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_SEM_VAGA);
        assertThat(campo(inscricao, "status")).isEqualTo(StatusInscricao.PENDENTE);
        verify(inscricaoRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-24 / CA-3: a contagem não inclui a própria inscrição quando ela já está aceita: aceitar de novo com as vagas cheias é gravado")
    void alterarStatus_naoDeveContarAPropria_quandoJaAceita() {
        alterarEncontra(StatusInscricao.ACEITA, 1, 1);

        InscritoResponse resposta = service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest("ACEITA"), ID_DA_RESPONSAVEL);

        assertThat(resposta.status()).isEqualTo(StatusInscricao.ACEITA);
    }

    @Test
    @DisplayName("RS-11: lança AcessoNegadoException quando a inscrição é de oportunidade de outra organização (RF-24 / CA-6)")
    void alterarStatus_deveNegar_quandoOportunidadeDeOutraOrganizacao() {
        Inscricao inscricao = daCidada(oportunidade(organizacao(ID_DA_OUTRA_ORGANIZACAO, ID_DA_OUTRA_RESPONSAVEL,
                StatusOrganizacao.APROVADA)), StatusInscricao.PENDENTE);
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(inscricao));

        assertThrows(AcessoNegadoException.class,
                () -> service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest("ACEITA"), ID_DA_RESPONSAVEL));

        assertThat(campo(inscricao, "status")).isEqualTo(StatusInscricao.PENDENTE);
        verify(inscricaoRepository, never()).saveAndFlush(any());
    }

    @ParameterizedTest(name = "organização {0}, novo status {1}")
    @MethodSource("organizacoesNaoAprovadasEDecisoes")
    @DisplayName("RS-13: organização dona PENDENTE ou REJEITADA não aceita nem recusa, e o status continua PENDENTE (RF-24 / CA-7)")
    void alterarStatus_deveNegar_quandoOrganizacaoNaoAprovada(StatusOrganizacao statusDaOrganizacao, String novoStatus) {
        Inscricao inscricao = daCidada(oportunidade(organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, statusDaOrganizacao)),
                StatusInscricao.PENDENTE);
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(inscricao));

        assertThrows(AcessoNegadoException.class,
                () -> service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest(novoStatus), ID_DA_RESPONSAVEL));

        assertThat(campo(inscricao, "status")).isEqualTo(StatusInscricao.PENDENTE);
        verify(inscricaoRepository, never()).saveAndFlush(any());
    }

    static Stream<Arguments> organizacoesNaoAprovadasEDecisoes() {
        return Stream.of(
                Arguments.of(StatusOrganizacao.PENDENTE, "ACEITA"),
                Arguments.of(StatusOrganizacao.PENDENTE, "RECUSADA"),
                Arguments.of(StatusOrganizacao.REJEITADA, "ACEITA"),
                Arguments.of(StatusOrganizacao.REJEITADA, "RECUSADA"));
    }

    @Test
    @DisplayName("RF-24 / CA-8: inscrição de oportunidade removida lança não encontrado e o status continua PENDENTE")
    void alterarStatus_deveLancarNaoEncontrado_quandoOportunidadeRemovida() {
        Oportunidade removida = disponivel();
        ReflectionTestUtils.setField(removida, "removida", true);
        Inscricao inscricao = daCidada(removida, StatusInscricao.PENDENTE);
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.of(inscricao));

        assertThrows(NaoEncontradoException.class,
                () -> service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest("ACEITA"), ID_DA_RESPONSAVEL));

        assertThat(campo(inscricao, "status")).isEqualTo(StatusInscricao.PENDENTE);
        verify(inscricaoRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-22 / CA-1: alterar o status de inscrição cancelada lança NaoEncontradoException")
    void alterarStatus_deveLancarNaoEncontrado_quandoInscricaoCancelada() {
        // cancelar apaga a linha (ADR-005): o findById não a encontra mais
        when(inscricaoRepository.findById(ID_DA_INSCRICAO)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class,
                () -> service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest("RECUSADA"), ID_DA_RESPONSAVEL));

        verify(inscricaoRepository, never()).saveAndFlush(any());
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"ACEITA", "RECUSADA"})
    @DisplayName("RS-23: a inscrição cancelada entre a leitura e a gravação vira NaoEncontradoException, não erro interno")
    void alterarStatus_deveLancarNaoEncontrado_quandoCanceladaEntreALeituraEAGravacao(String novoStatus) {
        alterarEncontra(StatusInscricao.PENDENTE, 30, 0);
        // o UPDATE não altera linha: o Spring Data JPA entrega a falha como ObjectOptimisticLockingFailureException
        when(inscricaoRepository.saveAndFlush(any(Inscricao.class)))
                .thenThrow(new ObjectOptimisticLockingFailureException(Inscricao.class, ID_DA_INSCRICAO));

        assertThrows(NaoEncontradoException.class,
                () -> service.alterarStatus(ID_DA_INSCRICAO, new StatusInscricaoRequest(novoStatus), ID_DA_RESPONSAVEL));
    }
}
