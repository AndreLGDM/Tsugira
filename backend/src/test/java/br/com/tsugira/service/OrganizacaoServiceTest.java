package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.dto.CadastroOrganizacaoRequest;
import br.com.tsugira.dto.CadastroUsuarioRequest;
import br.com.tsugira.dto.OrganizacaoRequest;
import br.com.tsugira.dto.OrganizacaoResponse;
import br.com.tsugira.dto.RejeicaoRequest;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.DecisaoOrganizacaoRepository;
import br.com.tsugira.repository.OrganizacaoRepository;

/** Regras de negócio do OrganizacaoService, sem banco (UC-02, UC-13, UC-14, UC-25, UC-26, UC-27). */
@ExtendWith(MockitoExtension.class)
class OrganizacaoServiceTest {

    // RF-08 / CA-8: relógio fixo em 2026-12-01 (fuso de Brasília)
    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 0);
    private static final Long ID_DO_RESPONSAVEL = 7L;
    private static final Long ID_DO_ADMIN = 1L;
    private static final Long ID_DA_ORGANIZACAO = 30L;
    private static final String DESCRICAO = "Oficinas gratuitas de leitura e escrita.";
    private static final String MOTIVO = "Atuação fora do escopo da plataforma.";
    private static final String MENSAGEM_IDADE = "É preciso ter 18 anos ou mais para se cadastrar.";
    private static final String MENSAGEM_NOME_BLOQUEADO = "O nome não pode ser alterado depois da aprovação.";

    @Mock
    private OrganizacaoRepository organizacaoRepository;

    @Mock
    private DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;

    @Mock
    private UsuarioService usuarioService;

    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(AGORA);

    @InjectMocks
    private OrganizacaoService service;

    private static CadastroUsuarioRequest responsavel(LocalDate nascimento) {
        return new CadastroUsuarioRequest("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", nascimento, true, null);
    }

    private static OrganizacaoRequest dadosDaOrganizacao(String nome) {
        return new OrganizacaoRequest(nome, DESCRICAO, "Recife", "PE", "https://exemplo.org");
    }

    private static Usuario usuarioResponsavel() {
        Usuario usuario = new Usuario();
        usuario.setNome("Maria Souza");
        usuario.setEmail("maria@exemplo.com");
        usuario.setPerfil(Perfil.ORGANIZACAO);
        usuario.setAtivo(true);
        return usuario;
    }

    private static Organizacao organizacao(StatusOrganizacao status, String motivoRejeicao) {
        Organizacao organizacao = new Organizacao();
        organizacao.setUsuario(usuarioResponsavel());
        organizacao.setNome("Coletivo Travessia");
        organizacao.setDescricao("Descrição antiga da organização, com texto suficiente.");
        organizacao.setCidade("Olinda");
        organizacao.setUf(Uf.PE);
        organizacao.setLink("https://antigo.exemplo.org");
        organizacao.setStatus(status);
        organizacao.setMotivoRejeicao(motivoRejeicao);
        organizacao.setCriadoEm(AGORA.minusDays(10));
        return organizacao;
    }

    private void saveDevolveOArgumento() {
        when(organizacaoRepository.save(any(Organizacao.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
    }

    private Organizacao organizacaoGravada() {
        ArgumentCaptor<Organizacao> captor = ArgumentCaptor.forClass(Organizacao.class);
        verify(organizacaoRepository).save(captor.capture());
        return captor.getValue();
    }

    private DecisaoOrganizacao decisaoGravada() {
        ArgumentCaptor<DecisaoOrganizacao> captor = ArgumentCaptor.forClass(DecisaoOrganizacao.class);
        verify(decisaoOrganizacaoRepository).save(captor.capture());
        return captor.getValue();
    }

    // ---------- cadastrar (UC-02) ----------

    @Test
    @DisplayName("RF-03 / CA-1, RS-12: cadastro cria o responsável com perfil ORGANIZACAO e a organização PENDENTE, ligada a ele")
    void cadastrar_deveCriarResponsavelEOrganizacaoPendente_quandoDadosValidos() {
        Usuario responsavel = usuarioResponsavel();
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(responsavel);
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), null));

        verify(usuarioService).criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO);
        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getUsuario()).isSameAs(responsavel);
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(gravada.getNome()).isEqualTo("Coletivo Travessia");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife");
        assertThat(gravada.getUf()).isEqualTo(Uf.PE);
        assertThat(gravada.getLink()).isEqualTo("https://exemplo.org");
        assertThat(gravada.getMotivoRejeicao()).isNull();
        assertThat(gravada.getCriadoEm()).isEqualTo(AGORA);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(resposta.nome()).isEqualTo("Coletivo Travessia");
    }

    @Test
    @DisplayName("RS-12: o perfil vindo no pedido nunca é lido; o responsável é sempre criado com ORGANIZACAO")
    void cadastrar_deveCriarComPerfilOrganizacao_mesmoComPerfilNoPedido() {
        CadastroUsuarioRequest dadosDoResponsavel = new CadastroUsuarioRequest("Maria Souza", "maria@exemplo.com",
                "Tsugira#2026a", LocalDate.of(1990, 5, 10), true, "ADMIN");
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(usuarioResponsavel());
        saveDevolveOArgumento();

        service.cadastrar(new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), "ADMIN"));

        verify(usuarioService).criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO);
        verify(usuarioService, never()).criarUsuario(any(), eq(Perfil.ADMIN));
    }

    @Test
    @DisplayName("RF-02 / CA-5, RS-34: responsável menor de 18 anos sai como erro em responsavel.dataNascimento e nenhuma organização é gravada")
    void cadastrar_deveRepassarErroComPrefixoResponsavel_quandoResponsavelMenorDe18() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(2008, 12, 2));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO))
                .thenThrow(new CampoInvalidoException("dataNascimento", MENSAGEM_IDADE));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, () -> service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), null)));

        assertThat(erro.getCampo()).isEqualTo("responsavel.dataNascimento");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_IDADE);
        verify(organizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-03 / CA-4: e-mail do responsável já cadastrado repassa o conflito e nenhuma organização é gravada")
    void cadastrar_deveRepassarConflito_quandoEmailJaCadastrado() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO))
                .thenThrow(new ConflitoException("Este e-mail já está cadastrado."));

        assertThrows(ConflitoException.class, () -> service.cadastrar(
                new CadastroOrganizacaoRequest(dadosDoResponsavel, dadosDaOrganizacao("Coletivo Travessia"), null)));

        verify(organizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-03 / CA-1, RS-16: o cadastro grava nome, descrição e cidade sem os espaços das pontas")
    void cadastrar_deveGravarTextosAparados_quandoComEspacosNasPontas() {
        CadastroUsuarioRequest dadosDoResponsavel = responsavel(LocalDate.of(1990, 5, 10));
        when(usuarioService.criarUsuario(dadosDoResponsavel, Perfil.ORGANIZACAO)).thenReturn(usuarioResponsavel());
        saveDevolveOArgumento();
        OrganizacaoRequest comEspacos = new OrganizacaoRequest("  Coletivo Travessia  ", "  " + DESCRICAO + "  ",
                "  Recife  ", "PE", "https://exemplo.org");

        OrganizacaoResponse resposta = service.cadastrar(new CadastroOrganizacaoRequest(dadosDoResponsavel, comEspacos, null));

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getNome()).isEqualTo("Coletivo Travessia");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife");
        assertThat(resposta.nome()).isEqualTo("Coletivo Travessia");
    }

    // ---------- buscarMinha (UC-13) ----------

    @Test
    @DisplayName("RF-07 / CA-1, RS-11: devolve a organização do usuário da sessão, com o status REJEITADA e o motivo")
    void buscarMinha_deveDevolverStatusEMotivo_quandoOrganizacaoRejeitada() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.REJEITADA, "Descrição insuficiente para a análise.")));

        OrganizacaoResponse resposta = service.buscarMinha(ID_DO_RESPONSAVEL);

        assertThat(resposta.nome()).isEqualTo("Coletivo Travessia");
        assertThat(resposta.descricao()).isEqualTo("Descrição antiga da organização, com texto suficiente.");
        assertThat(resposta.cidade()).isEqualTo("Olinda");
        assertThat(resposta.uf()).isEqualTo(Uf.PE);
        assertThat(resposta.link()).isEqualTo("https://antigo.exemplo.org");
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(resposta.motivoRejeicao()).isEqualTo("Descrição insuficiente para a análise.");
    }

    // ---------- atualizarMinha (UC-14) ----------

    @Test
    @DisplayName("RF-07 / CA-2, RS-35: organização APROVADA com o mesmo nome altera a descrição e continua APROVADA")
    void atualizarMinha_deveAtualizarEManterAprovada_quandoAprovadaComOMesmoNome() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao("Coletivo Travessia"), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife");
        assertThat(gravada.getLink()).isEqualTo("https://exemplo.org");
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.descricao()).isEqualTo(DESCRICAO);
    }

    @Test
    @DisplayName("RF-07 / CA-6, RS-35: organização APROVADA com outro nome recebe erro no campo nome e nada é gravado")
    void atualizarMinha_deveRecusarNoCampoNome_quandoAprovadaMudaONome() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizarMinha(dadosDaOrganizacao("Associação Nova Aurora"), ID_DO_RESPONSAVEL));

        assertThat(erro.getCampo()).isEqualTo("nome");
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_NOME_BLOQUEADO);
        verify(organizacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-07 / CA-3, RS-15: organização REJEITADA que salva volta para PENDENTE, com o motivo apagado")
    void atualizarMinha_deveVoltarParaPendenteSemMotivo_quandoRejeitada() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.REJEITADA, "Descrição insuficiente para a análise.")));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao("Coletivo Travessia Recife"), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(gravada.getMotivoRejeicao()).isNull();
        assertThat(gravada.getNome()).isEqualTo("Coletivo Travessia Recife");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(resposta.motivoRejeicao()).isNull();
    }

    @Test
    @DisplayName("RF-07 / CA-5, RS-15: organização PENDENTE altera os dados, inclusive o nome, e continua PENDENTE")
    void atualizarMinha_deveAtualizarInclusiveONomeEManterPendente_quandoPendente() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao("Associação Nova Aurora"), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getNome()).isEqualTo("Associação Nova Aurora");
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.PENDENTE);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.PENDENTE);
    }

    @Test
    @DisplayName("RF-07 / CA-5, RS-16: a edição grava nome, descrição e cidade sem os espaços das pontas")
    void atualizarMinha_deveGravarTextosAparados_quandoComEspacosNasPontas() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        saveDevolveOArgumento();
        OrganizacaoRequest comEspacos = new OrganizacaoRequest("  Associação Nova Aurora  ", "  " + DESCRICAO + "  ",
                "  Recife  ", "PE", "https://exemplo.org");

        OrganizacaoResponse resposta = service.atualizarMinha(comEspacos, ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getNome()).isEqualTo("Associação Nova Aurora");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getCidade()).isEqualTo("Recife");
        assertThat(resposta.nome()).isEqualTo("Associação Nova Aurora");
    }

    @Test
    @DisplayName("RF-07 / CA-2, RS-35: organização APROVADA que envia o mesmo nome com espaços nas pontas é aceita e continua APROVADA com o nome gravado")
    void atualizarMinha_deveAceitarEManterAprovada_quandoMesmoNomeComEspacosNasPontas() {
        when(organizacaoRepository.findByUsuarioId(ID_DO_RESPONSAVEL))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.atualizarMinha(dadosDaOrganizacao(" Coletivo Travessia "), ID_DO_RESPONSAVEL);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getNome()).isEqualTo("Coletivo Travessia");
        assertThat(gravada.getDescricao()).isEqualTo(DESCRICAO);
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
    }

    // ---------- listar (UC-25) ----------

    @Test
    @DisplayName("RF-08 / CA-1: com o filtro de status, lista só as organizações com responsável e aquele status")
    void listar_deveFiltrarPorStatus_quandoStatusInformado() {
        Organizacao pendente = organizacao(StatusOrganizacao.PENDENTE, null);
        when(organizacaoRepository.findByStatusAndUsuarioIsNotNull(eq(StatusOrganizacao.PENDENTE), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(pendente), PageRequest.of(0, 20), 1));

        Page<OrganizacaoResponse> pagina = service.listar(StatusOrganizacao.PENDENTE, PageRequest.of(0, 20));

        assertThat(pagina.getContent()).extracting(OrganizacaoResponse::nome).containsExactly("Coletivo Travessia");
        assertThat(pagina.getTotalElements()).isEqualTo(1);
        verify(organizacaoRepository, never()).findByUsuarioIsNotNull(any());
    }

    @Test
    @DisplayName("RF-08 / CA-10: sem o filtro de status, lista todas as organizações com responsável")
    void listar_deveListarTodasComResponsavel_quandoSemStatus() {
        when(organizacaoRepository.findByUsuarioIsNotNull(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

        Page<OrganizacaoResponse> pagina = service.listar(null, PageRequest.of(0, 20));

        assertThat(pagina.getContent()).isEmpty();
        verify(organizacaoRepository, never()).findByStatusAndUsuarioIsNotNull(any(), any());
    }

    @Test
    @DisplayName("RS-26: o sort do cliente não chega à consulta; o service pede só número e tamanho da página, em ordem de id crescente")
    void listar_deveDescartarOSortDoCliente() {
        when(organizacaoRepository.findByStatusAndUsuarioIsNotNull(eq(StatusOrganizacao.PENDENTE), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(2, 15), 0));
        when(organizacaoRepository.findByUsuarioIsNotNull(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(2, 15), 0));
        Pageable doCliente = PageRequest.of(2, 15, Sort.by(Sort.Direction.DESC, "nome"));

        service.listar(StatusOrganizacao.PENDENTE, doCliente);
        service.listar(null, doCliente);

        PageRequest esperado = PageRequest.of(2, 15, Sort.by(Sort.Direction.ASC, "id"));
        verify(organizacaoRepository).findByStatusAndUsuarioIsNotNull(StatusOrganizacao.PENDENTE, esperado);
        verify(organizacaoRepository).findByUsuarioIsNotNull(esperado);
    }

    // ---------- aprovar (UC-26) ----------

    @Test
    @DisplayName("RF-08 / CA-2, RS-15, RS-12: aprovar muda o status para APROVADA e acrescenta ao histórico a decisão, a data do relógio e o ADMIN da sessão")
    void aprovar_deveAprovarERegistrarDecisao_quandoOrganizacaoPendente() {
        Organizacao pendente = organizacao(StatusOrganizacao.PENDENTE, null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(pendente));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.aprovar(ID_DA_ORGANIZACAO, ID_DO_ADMIN);

        assertThat(organizacaoGravada().getStatus()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.APROVADA);
        DecisaoOrganizacao decisao = decisaoGravada();
        assertThat(decisao.getOrganizacao()).isSameAs(pendente);
        assertThat(decisao.getDecisao()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(decisao.getAutorId()).isEqualTo(ID_DO_ADMIN);
        assertThat(decisao.getDecididoEm()).isEqualTo(AGORA);
        assertThat(decisao.getMotivo()).isNull();
    }

    @Test
    @DisplayName("RS-15: aprovar uma organização REJEITADA apaga o motivo da rejeição anterior")
    void aprovar_deveApagarOMotivo_quandoOrganizacaoRejeitada() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.REJEITADA, MOTIVO)));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.aprovar(ID_DA_ORGANIZACAO, ID_DO_ADMIN);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(gravada.getMotivoRejeicao()).isNull();
        assertThat(resposta.motivoRejeicao()).isNull();
    }

    @Test
    @DisplayName("RF-08 / CA-7: aprovar organização que não existe, ou cujo responsável excluiu a conta, lança NaoEncontradoException e nada é gravado")
    void aprovar_deveLancarNaoEncontrado_quandoOrganizacaoNaoExiste() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class, () -> service.aprovar(ID_DA_ORGANIZACAO, ID_DO_ADMIN));

        verify(organizacaoRepository, never()).save(any());
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    // ---------- rejeitar (UC-27) ----------

    @Test
    @DisplayName("RF-08 / CA-4, RS-15, RS-12: rejeitar grava o status REJEITADA e o motivo, e acrescenta ao histórico a decisão com o motivo, a data e o ADMIN da sessão")
    void rejeitar_deveRejeitarERegistrarDecisaoComMotivo_quandoOrganizacaoPendente() {
        Organizacao pendente = organizacao(StatusOrganizacao.PENDENTE, null);
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.of(pendente));
        saveDevolveOArgumento();

        OrganizacaoResponse resposta = service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);

        Organizacao gravada = organizacaoGravada();
        assertThat(gravada.getStatus()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(gravada.getMotivoRejeicao()).isEqualTo(MOTIVO);
        assertThat(resposta.status()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(resposta.motivoRejeicao()).isEqualTo(MOTIVO);
        DecisaoOrganizacao decisao = decisaoGravada();
        assertThat(decisao.getOrganizacao()).isSameAs(pendente);
        assertThat(decisao.getDecisao()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(decisao.getMotivo()).isEqualTo(MOTIVO);
        assertThat(decisao.getAutorId()).isEqualTo(ID_DO_ADMIN);
        assertThat(decisao.getDecididoEm()).isEqualTo(AGORA);
    }

    @Test
    @DisplayName("RF-08, RS-15: o ADMIN rejeita uma organização já APROVADA")
    void rejeitar_deveRejeitar_quandoOrganizacaoAprovada() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.APROVADA, null)));
        saveDevolveOArgumento();

        service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);

        assertThat(organizacaoGravada().getStatus()).isEqualTo(StatusOrganizacao.REJEITADA);
        assertThat(decisaoGravada().getDecisao()).isEqualTo(StatusOrganizacao.REJEITADA);
    }

    @Test
    @DisplayName("RF-08 / CA-7: rejeitar organização que não existe, ou cujo responsável excluiu a conta, lança NaoEncontradoException e nada é gravado")
    void rejeitar_deveLancarNaoEncontrado_quandoOrganizacaoNaoExiste() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class,
                () -> service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN));

        verify(organizacaoRepository, never()).save(any());
        verify(decisaoOrganizacaoRepository, never()).save(any());
    }

    // ---------- histórico (RS-15) ----------

    @Test
    @DisplayName("RF-08 / CA-8, RS-15: aprovar, rejeitar e aprovar de novo gravam três registros novos, em ordem, sem alterar os anteriores")
    void decisoes_devemAcrescentarUmRegistroCadaUma_semAlterarOsAnteriores() {
        when(organizacaoRepository.findByIdAndUsuarioIsNotNull(ID_DA_ORGANIZACAO))
                .thenReturn(Optional.of(organizacao(StatusOrganizacao.PENDENTE, null)));
        saveDevolveOArgumento();

        service.aprovar(ID_DA_ORGANIZACAO, ID_DO_ADMIN);
        service.rejeitar(ID_DA_ORGANIZACAO, new RejeicaoRequest(MOTIVO), ID_DO_ADMIN);
        service.aprovar(ID_DA_ORGANIZACAO, ID_DO_ADMIN);

        ArgumentCaptor<DecisaoOrganizacao> captor = ArgumentCaptor.forClass(DecisaoOrganizacao.class);
        verify(decisaoOrganizacaoRepository, times(3)).save(captor.capture());
        List<DecisaoOrganizacao> decisoes = captor.getAllValues();
        assertThat(decisoes).doesNotHaveDuplicates();
        assertThat(decisoes).extracting(DecisaoOrganizacao::getDecisao)
                .containsExactly(StatusOrganizacao.APROVADA, StatusOrganizacao.REJEITADA, StatusOrganizacao.APROVADA);
        assertThat(decisoes).extracting(DecisaoOrganizacao::getMotivo).containsExactly(null, MOTIVO, null);
        assertThat(decisoes).extracting(DecisaoOrganizacao::getAutorId).containsOnly(ID_DO_ADMIN);
        assertThat(decisoes).extracting(DecisaoOrganizacao::getDecididoEm).containsOnly(AGORA);
    }
}
