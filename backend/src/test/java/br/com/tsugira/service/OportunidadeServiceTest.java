package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.sql.SQLIntegrityConstraintViolationException;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.dto.ContagemResponse;
import br.com.tsugira.dto.IndicadoresResponse;
import br.com.tsugira.dto.MinhaOportunidadeResponse;
import br.com.tsugira.dto.OportunidadeDetalheResponse;
import br.com.tsugira.dto.OportunidadeRequest;
import br.com.tsugira.dto.OportunidadeResponse;
import br.com.tsugira.dto.RemocaoOportunidadeRequest;
import br.com.tsugira.exception.AcessoNegadoException;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.AcaoOportunidade;
import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.ConferenciaAprovacao;
import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.DecisaoOportunidade;
import br.com.tsugira.model.Modalidade;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.StatusInscricao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.CategoriaRepository;
import br.com.tsugira.repository.DecisaoOportunidadeRepository;
import br.com.tsugira.repository.DecisaoOrganizacaoRepository;
import br.com.tsugira.repository.InscricaoRepository;
import br.com.tsugira.repository.OportunidadeRepository;
import br.com.tsugira.repository.OrganizacaoRepository;
import br.com.tsugira.repository.TermoDaBusca;
import br.com.tsugira.repository.UsuarioRepository;

/**
 * Regras de negócio do OportunidadeService, sem banco (UC-10, UC-11, UC-15, UC-16, UC-17, UC-18;
 * RF-11 a RF-18, RS-11 a RS-13, RS-16, RS-23, RS-26, RS-48, RS-50; busca ampliada: RS-56). RF-13 / CA-8 (trava com
 * inscrição aceita) entrou na fatia 5.
 */
@ExtendWith(MockitoExtension.class)
class OportunidadeServiceTest {

    // RF-11 / CA-8, CA-12: relógio fixo em 2026-12-01 10:00 (fuso de Brasília)
    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 0);
    private static final LocalDate HOJE = AGORA.toLocalDate();
    private static final Long ID_DO_ADMIN = 1L;
    private static final Long ID_DA_RESPONSAVEL = 7L;
    private static final Long ID_DA_OUTRA_RESPONSAVEL = 8L;
    private static final Long ID_DO_CIDADAO = 9L;
    private static final Long ID_DA_ORGANIZACAO = 30L;
    private static final Long ID_DA_OUTRA_ORGANIZACAO = 31L;
    private static final Long ID_DA_CATEGORIA = 4L;
    private static final Long ID_DA_OPORTUNIDADE = 50L;
    private static final String TITULO = "Curso gratuito de informática básica";
    private static final String CHAVE_DO_TITULO = "cursogratuitodeinformaticabasica";
    private static final String DESCRICAO = "Aulas gratuitas de computador para quem nunca usou um, em grupos pequenos.";
    private static final String LOCAL = "Rua da Aurora, 100 — Boa Vista";
    private static final String MOTIVO_DO_ADMIN = "Oferece atendimento de saúde, o que o edital não permite";

    private static final String MENSAGEM_NAO_APROVADA = "Sua organização ainda não foi aprovada para publicar.";
    private static final String MENSAGEM_SEM_TITULO = "Informe o título.";
    private static final String MENSAGEM_TITULO_SEM_LETRA = "Escreva o título com pelo menos uma letra.";
    private static final String MENSAGEM_SEM_CIDADE = "Informe a cidade.";
    // cidade pela lista do IBGE (RF-11 / CA-11): a mensagem dos caracteres deixou de existir; vale a da lista
    private static final String MENSAGEM_CIDADE_FORA_DA_LISTA = MunicipiosDeTeste.CIDADE_FORA_DA_LISTA;
    private static final String MENSAGEM_SEM_LOCAL = "Informe o endereço onde a oportunidade acontece.";
    private static final String MENSAGEM_PRAZO_PASSADO = "O prazo deve ser hoje ou uma data futura.";
    private static final String MENSAGEM_TETO_PRAZO = "O prazo pode ser de até um ano a partir de hoje. Escolha uma data até 01/12/2027.";
    private static final String MENSAGEM_INICIO_PASSADO = "Essa data já passou. Escolha uma data e um horário a partir de agora.";
    private static final String MENSAGEM_TETO_INICIO = "O início pode ser em até um ano a partir de hoje. Escolha uma data até 01/12/2027.";
    private static final String MENSAGEM_CATEGORIA_REMOVIDA = "A categoria escolhida foi removida. Escolha outra.";
    private static final String MENSAGEM_TITULO_REPETIDO = "Sua organização já tem a oportunidade \"" + TITULO
            + "\". Mude o título ou edite a que já existe.";
    private static final String MENSAGEM_CORRIDA_DO_TITULO = "Sua organização já tem uma oportunidade com este título. "
            + "Mude o título ou edite a que já existe.";
    private static final String MENSAGEM_VAGAS = "O número de vagas não pode ser menor que o de inscrições aceitas.";
    private static final String MENSAGEM_SEM_MOTIVO = "Informe o motivo.";
    private static final String MENSAGEM_TAMANHO_MOTIVO = "O motivo deve ter de 10 a 500 caracteres.";
    private static final String MENSAGEM_SEM_DESCRICAO = "Informe a descrição.";
    private static final String MENSAGEM_VERSAO_MUDOU = "Os dados da oportunidade mudaram. Confira de novo.";
    private static final String MENSAGEM_TRAVA = "Esta oportunidade já tem inscrições aceitas: local, cidade, UF, início e modalidade não "
            + "podem mudar. Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga.";
    private static final String ESPACO_QUE_NAO_QUEBRA = " ";

    @Mock
    private OportunidadeRepository oportunidadeRepository;

    @Mock
    private OrganizacaoRepository organizacaoRepository;

    @Mock
    private CategoriaRepository categoriaRepository;

    @Mock
    private InscricaoRepository inscricaoRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private DecisaoOportunidadeRepository decisaoOportunidadeRepository;

    // fatia 6 (UC-11, RS-52): a última decisão da organização, para o selo "CNPJ verificado"
    @Mock
    private DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;

    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(AGORA);

    // busca ampliada (UC-10): o dicionário real, lido do classpath; dublê só onde o teste o pede
    @Spy
    private SinonimosDaBusca sinonimos = new SinonimosDaBusca();

    // cidade pela lista do IBGE: o dublê responde como o MunicipioService do contrato, sobre uma lista curta e real
    @Mock
    private MunicipioService municipioService;

    @InjectMocks
    private OportunidadeService service;

    @BeforeEach
    void dubleDaListaDeMunicipios() {
        MunicipiosDeTeste.imitarALista(municipioService);
    }

    // ---------- montagem dos dados (fictícios) ----------

    /** Os campos são os de classes.md; entram por reflexão, sem supor construtor nem setters além dos que já existem. */
    private static Usuario usuario(Long id, Perfil perfil) {
        Usuario usuario = new Usuario();
        ReflectionTestUtils.setField(usuario, "id", id);
        usuario.setNome("Pessoa Fictícia");
        usuario.setEmail("pessoa" + id + "@exemplo.com");
        usuario.setPerfil(perfil);
        usuario.setAtivo(true);
        return usuario;
    }

    private static Organizacao organizacao(Long id, Long responsavelId, StatusOrganizacao status) {
        Organizacao organizacao = new Organizacao();
        ReflectionTestUtils.setField(organizacao, "id", id);
        organizacao.setUsuario(usuario(responsavelId, Perfil.ORGANIZACAO));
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

    private static Categoria categoria() {
        Categoria categoria = new Categoria();
        ReflectionTestUtils.setField(categoria, "id", ID_DA_CATEGORIA);
        ReflectionTestUtils.setField(categoria, "nome", "Inclusão digital");
        ReflectionTestUtils.setField(categoria, "chave", "inclusaodigital");
        return categoria;
    }

    private static Oportunidade oportunidade(Long id, Organizacao dona, String titulo) {
        Oportunidade oportunidade = new Oportunidade();
        ReflectionTestUtils.setField(oportunidade, "id", id);
        ReflectionTestUtils.setField(oportunidade, "organizacao", dona);
        ReflectionTestUtils.setField(oportunidade, "categoria", categoria());
        ReflectionTestUtils.setField(oportunidade, "titulo", titulo);
        ReflectionTestUtils.setField(oportunidade, "descricao", DESCRICAO);
        ReflectionTestUtils.setField(oportunidade, "publicoPrioritario", PublicoPrioritario.PESSOAS_50_MAIS);
        ReflectionTestUtils.setField(oportunidade, "modalidade", Modalidade.PRESENCIAL);
        ReflectionTestUtils.setField(oportunidade, "cidade", "Recife");
        ReflectionTestUtils.setField(oportunidade, "uf", Uf.PE);
        // cidade pela lista do IBGE: o registro atual tem o código de Recife (o dado antigo, sem código, é montado no teste)
        ReflectionTestUtils.setField(oportunidade, "codigoIbge", 2611606);
        ReflectionTestUtils.setField(oportunidade, "local", LOCAL);
        ReflectionTestUtils.setField(oportunidade, "inicio", LocalDateTime.of(2027, 1, 5, 14, 0));
        ReflectionTestUtils.setField(oportunidade, "prazo", LocalDate.of(2026, 12, 31));
        ReflectionTestUtils.setField(oportunidade, "vagas", 30);
        ReflectionTestUtils.setField(oportunidade, "removida", false);
        ReflectionTestUtils.setField(oportunidade, "chaveTitulo", TextoNormalizado.chaveDeComparacao(titulo));
        ReflectionTestUtils.setField(oportunidade, "criadaEm", LocalDateTime.of(2026, 11, 20, 9, 0));
        ReflectionTestUtils.setField(oportunidade, "editadaEm", null);
        return oportunidade;
    }

    private static Oportunidade daOrganizacao() {
        return oportunidade(ID_DA_OPORTUNIDADE, aprovada(), TITULO);
    }

    private static Object campo(Object objeto, String nome) {
        return ReflectionTestUtils.getField(objeto, nome);
    }

    /** O OportunidadeRequest é um record: o teste monta cada pedido a partir do de RF-11 / CA-1. */
    private static final class Pedido {
        String titulo = TITULO;
        String descricao = DESCRICAO;
        Long categoriaId = ID_DA_CATEGORIA;
        String publicoPrioritario = "PESSOAS_50_MAIS";
        String modalidade = "PRESENCIAL";
        String cidade = "Recife";
        String uf = "PE";
        String local = LOCAL;
        LocalDateTime inicio = LocalDateTime.of(2027, 1, 5, 14, 0);
        LocalDate prazo = LocalDate.of(2026, 12, 31);
        Integer vagas = 30;
        String link = null;

        Pedido com(String campo, Object valor) {
            switch (campo) {
                case "titulo" -> titulo = (String) valor;
                case "descricao" -> descricao = (String) valor;
                case "modalidade" -> modalidade = (String) valor;
                case "cidade" -> cidade = (String) valor;
                case "uf" -> uf = (String) valor;
                case "local" -> local = (String) valor;
                case "inicio" -> inicio = (LocalDateTime) valor;
                case "prazo" -> prazo = (LocalDate) valor;
                case "vagas" -> vagas = (Integer) valor;
                default -> throw new IllegalArgumentException(campo);
            }
            return this;
        }

        OportunidadeRequest montar() {
            return new OportunidadeRequest(titulo, descricao, categoriaId, publicoPrioritario, modalidade, cidade, uf, local,
                    inicio, prazo, vagas, link);
        }
    }

    private static OportunidadeRequest pedidoValido() {
        return new Pedido().montar();
    }

    private static OportunidadeRequest pedidoCom(String campo, Object valor) {
        return new Pedido().com(campo, valor).montar();
    }

    private void sessaoDaOrganizacao(Organizacao organizacao) {
        when(organizacaoRepository.findByUsuarioId(ID_DA_RESPONSAVEL)).thenReturn(Optional.of(organizacao));
    }

    /** O caminho de criar até a gravação: categoria existe, ninguém tem o título, o banco devolve o id. */
    private void criarChegaAGravar() {
        sessaoDaOrganizacao(aprovada());
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria()));
        when(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(eq(ID_DA_ORGANIZACAO), anyString()))
                .thenReturn(Optional.empty());
        lenient().when(oportunidadeRepository.saveAndFlush(any(Oportunidade.class))).thenAnswer(chamada -> {
            Oportunidade gravada = chamada.getArgument(0);
            ReflectionTestUtils.setField(gravada, "id", ID_DA_OPORTUNIDADE);
            return gravada;
        });
    }

    /** O caminho de editar até a gravação, para a oportunidade da organização da sessão. */
    private Oportunidade atualizarChegaAGravar() {
        Oportunidade existente = daOrganizacao();
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(existente));
        lenient().when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria()));
        lenient().when(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(eq(ID_DA_ORGANIZACAO), anyString()))
                .thenReturn(Optional.empty());
        lenient().when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(0L);
        lenient().when(oportunidadeRepository.saveAndFlush(any(Oportunidade.class))).thenAnswer(chamada -> chamada.getArgument(0));
        return existente;
    }

    private Oportunidade oportunidadeGravada() {
        ArgumentCaptor<Oportunidade> gravada = ArgumentCaptor.forClass(Oportunidade.class);
        verify(oportunidadeRepository).saveAndFlush(gravada.capture());
        return gravada.getValue();
    }

    private DecisaoOportunidade registroGravado() {
        ArgumentCaptor<DecisaoOportunidade> registro = ArgumentCaptor.forClass(DecisaoOportunidade.class);
        verify(decisaoOportunidadeRepository).save(registro.capture());
        return registro.getValue();
    }

    private static void assertCampoInvalido(CampoInvalidoException erro, String campo, String mensagem) {
        assertThat(erro.getCampo()).isEqualTo(campo);
        if (mensagem != null) {
            assertThat(erro.getMessage()).isEqualTo(mensagem);
        }
    }

    // A recusa do banco como o Spring a entrega com o MySQL 8 e o Hibernate 7 (sondada no tsugira_test em
    // 2026-12-03): a mensagem do driver e o nome da restrição na causa do Hibernate.

    private static DataIntegrityViolationException recusaDoBanco(String mensagemDoBanco, String restricao,
            org.hibernate.exception.ConstraintViolationException.ConstraintKind tipo, int codigo) {
        String comando = "could not execute statement [" + mensagemDoBanco + "] [insert into oportunidade (...) values (...)]";
        org.hibernate.exception.ConstraintViolationException causa = new org.hibernate.exception.ConstraintViolationException(
                comando, new SQLIntegrityConstraintViolationException(mensagemDoBanco, "23000", codigo), tipo, restricao);
        return new DataIntegrityViolationException(comando + "; SQL [insert into oportunidade (...) values (...)]; constraint ["
                + restricao + "]", causa);
    }

    private static DataIntegrityViolationException recusaDoTituloRepetido() {
        return recusaDoBanco("Duplicate entry '30-" + CHAVE_DO_TITULO + "' for key 'oportunidade.uk_oportunidade_organizacao_chave_ativa'",
                "oportunidade.uk_oportunidade_organizacao_chave_ativa",
                org.hibernate.exception.ConstraintViolationException.ConstraintKind.UNIQUE, 1062);
    }

    private static DataIntegrityViolationException recusaDaCategoriaRemovida() {
        return recusaDoBanco("Cannot add or update a child row: a foreign key constraint fails (`tsugira_test`.`oportunidade`, "
                + "CONSTRAINT `fk_oportunidade_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categoria` (`id`))",
                "fk_oportunidade_categoria", org.hibernate.exception.ConstraintViolationException.ConstraintKind.FOREIGN_KEY, 1452);
    }

    private static DataIntegrityViolationException recusaDeOutraRestricao() {
        return recusaDoBanco("Cannot add or update a child row: a foreign key constraint fails (`tsugira_test`.`oportunidade`, "
                + "CONSTRAINT `fk_oportunidade_organizacao` FOREIGN KEY (`organizacao_id`) REFERENCES `organizacao` (`id`))",
                "fk_oportunidade_organizacao", org.hibernate.exception.ConstraintViolationException.ConstraintKind.FOREIGN_KEY, 1452);
    }

    // ---------- criar (UC-15) ----------

    @Test
    @DisplayName("RF-11 / CA-1, CA-6, RS-12: publicar grava a oportunidade para a organização da sessão e devolve a resposta")
    void criar_deveGravarParaAOrganizacaoDaSessao() {
        criarChegaAGravar();

        OportunidadeResponse resposta = service.criar(pedidoValido(), ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(((Organizacao) campo(gravada, "organizacao")).getId()).isEqualTo(ID_DA_ORGANIZACAO);
        assertThat(campo(gravada, "removida")).isEqualTo(false);
        assertThat(campo(gravada, "titulo")).isEqualTo(TITULO);
        assertThat(campo(gravada, "chaveTitulo")).isEqualTo(CHAVE_DO_TITULO);
        assertThat(campo(gravada, "publicoPrioritario")).isEqualTo(PublicoPrioritario.PESSOAS_50_MAIS);
        assertThat(campo(gravada, "modalidade")).isEqualTo(Modalidade.PRESENCIAL);
        assertThat(campo(gravada, "local")).isEqualTo(LOCAL);
        assertThat(campo(gravada, "inicio")).isEqualTo(LocalDateTime.of(2027, 1, 5, 14, 0));
        assertThat(campo(gravada, "prazo")).isEqualTo(LocalDate.of(2026, 12, 31));
        assertThat(campo(gravada, "vagas")).isEqualTo(30);
        assertThat(resposta.id()).isEqualTo(ID_DA_OPORTUNIDADE);
        assertThat(resposta.titulo()).isEqualTo(TITULO);
        assertThat(resposta.organizacaoNome()).isEqualTo("Coletivo Travessia");
        assertThat(resposta.categoriaNome()).isEqualTo("Inclusão digital");
        assertThat(resposta.aberta()).isTrue();
        verify(oportunidadeRepository).findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(ID_DA_ORGANIZACAO, CHAVE_DO_TITULO);
        verifyNoInteractions(decisaoOportunidadeRepository);
    }

    @Test
    @DisplayName("RS-48: publicar grava criadaEm e editar grava editadaEm com o relógio do servidor")
    void criarEAtualizar_devemGravarAsDatasDoRelogio() {
        criarChegaAGravar();

        service.criar(pedidoValido(), ID_DA_RESPONSAVEL);

        Oportunidade criada = oportunidadeGravada();
        assertThat(campo(criada, "criadaEm")).isEqualTo(AGORA);
        assertThat(campo(criada, "editadaEm")).isNull();

        // RF-13 / CA-7: dois dias depois, a edição grava editadaEm e não muda criadaEm
        relogio.avancar(Duration.ofDays(2).plusHours(5));
        Oportunidade existente = daOrganizacao();
        LocalDateTime criadaAntes = (LocalDateTime) campo(existente, "criadaEm");
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(existente));
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(0L);

        service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("vagas", 40), ID_DA_RESPONSAVEL);

        assertThat(campo(existente, "editadaEm")).isEqualTo(LocalDateTime.of(2026, 12, 3, 15, 0));
        assertThat(campo(existente, "criadaEm")).isEqualTo(criadaAntes);
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(value = StatusOrganizacao.class, names = {"PENDENTE", "REJEITADA"})
    @DisplayName("RF-11 / CA-2, RS-13: organização PENDENTE ou REJEITADA não publica e nada é consultado nem gravado")
    void criar_deveNegar_quandoOrganizacaoNaoAprovada(StatusOrganizacao status) {
        sessaoDaOrganizacao(organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, status));

        AcessoNegadoException erro = assertThrows(AcessoNegadoException.class,
                () -> service.criar(pedidoValido(), ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_NAO_APROVADA);
        verifyNoInteractions(categoriaRepository, oportunidadeRepository, decisaoOportunidadeRepository);
    }

    @Test
    @DisplayName("RS-16: título, cidade e local são gravados normalizados, e a descrição só perde os invisíveis (RF-11 / CA-10)")
    void criar_deveGravarTextosNormalizados() {
        criarChegaAGravar();
        OportunidadeRequest pedido = new Pedido()
                .com("titulo", "  Curso gratuito de   informática básica ")
                .com("cidade", "Recife​")
                .com("local", "  Rua da Aurora, 100 —  Boa Vista ")
                .com("descricao", "Aulas gratuitas de computador.\nTraga um docu‮mento com foto.")
                .montar();

        OportunidadeResponse resposta = service.criar(pedido, ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "titulo")).isEqualTo(TITULO);
        assertThat(campo(gravada, "cidade")).isEqualTo("Recife");
        assertThat(campo(gravada, "local")).isEqualTo(LOCAL);
        assertThat(campo(gravada, "descricao")).isEqualTo("Aulas gratuitas de computador.\nTraga um documento com foto.");
        assertThat(campo(gravada, "chaveTitulo")).isEqualTo(CHAVE_DO_TITULO);
        assertThat(resposta.titulo()).isEqualTo(TITULO);
        assertThat(resposta.cidade()).isEqualTo("Recife");
        assertThat(resposta.local()).isEqualTo(LOCAL);
    }

    static Stream<Arguments> textosInvalidosDepoisDeNormalizar() {
        return Stream.of(
                Arguments.of("título só com U+00A0 e U+200B", "titulo", " ​ ", "titulo", MENSAGEM_SEM_TITULO),
                Arguments.of("título sem letra", "titulo", "12345", "titulo", MENSAGEM_TITULO_SEM_LETRA),
                Arguments.of("título com 4 caracteres", "titulo", "Abcd", "titulo", null),
                Arguments.of("título com 4 caracteres depois de aparar", "titulo", "  Ab​cd  ", "titulo", null),
                Arguments.of("título com 121 caracteres", "titulo", "a".repeat(121), "titulo", null),
                Arguments.of("local só com espaços", "local", "     ", "local", MENSAGEM_SEM_LOCAL),
                Arguments.of("local só com invisíveis", "local", "​‮﻿", "local", MENSAGEM_SEM_LOCAL),
                Arguments.of("local com 4 caracteres", "local", "Ru a", "local", null),
                Arguments.of("local com 201 caracteres", "local", "a".repeat(201), "local", null),
                Arguments.of("descrição com 16 caracteres e 10 invisíveis", "descricao", "Oficina gratuita" + "​".repeat(10),
                        "descricao", null),
                // code-review da rodada 1 do /gate: o U+00A0 passa no isBlank e enchia o mínimo de 20
                Arguments.of("descrição só com 20 U+00A0", "descricao", ESPACO_QUE_NAO_QUEBRA.repeat(20), "descricao",
                        MENSAGEM_SEM_DESCRICAO));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("textosInvalidosDepoisDeNormalizar")
    @DisplayName("RS-16: título, local, cidade e descrição vazios, fora do tamanho ou sem letra depois de normalizados lançam erro no campo e nada é gravado")
    void criar_deveRecusarTextoInvalidoDepoisDeNormalizar(String caso, String campo, Object valor, String campoDoErro,
            String mensagem) {
        sessaoDaOrganizacao(aprovada());

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criar(pedidoCom(campo, valor), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, campoDoErro, mensagem);
        // os textos são conferidos antes da categoria e do título repetido (ordem de UC-15)
        verifyNoInteractions(categoriaRepository, oportunidadeRepository, decisaoOportunidadeRepository);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Recife 2", "81 99999-0000", "PIX: Recife", "Rec.", "Recife_PE", " R ",
            "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"})
    @DisplayName("RF-11 / CA-11, RS-16: cidade com número ou símbolo, ou fora de 2 a 80, responde \"Escolha uma cidade da lista.\" no campo cidade, na última conferência, e nada é gravado")
    void criar_deveRecusarCidadeComOutrosCaracteres(String cidade) {
        criarChegaAGravar();

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criar(pedidoCom("cidade", cidade), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "cidade", MENSAGEM_CIDADE_FORA_DA_LISTA);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    @ParameterizedTest(name = "\"{0}\" é gravada como \"{1}\"")
    @MethodSource("cidadesAceitas")
    @DisplayName("RF-11 / CA-11, RS-57: a cidade com hífen ou apóstrofo (comum ou tipográfico) é gravada com o nome da lista")
    void criar_deveAceitarCidadeEGravarApostrofoComum(String cidade, String gravada) {
        criarChegaAGravar();

        // cidade pela lista do IBGE: as quatro são de SP, e o nome gravado é o da lista
        OportunidadeResponse resposta = service.criar(new Pedido().com("cidade", cidade).com("uf", "SP").montar(),
                ID_DA_RESPONSAVEL);

        assertThat(campo(oportunidadeGravada(), "cidade")).isEqualTo(gravada);
        assertThat(resposta.cidade()).isEqualTo(gravada);
    }

    static Stream<Arguments> cidadesAceitas() {
        return Stream.of(
                Arguments.of("Embu-Guaçu", "Embu-Guaçu"),
                Arguments.of("Santa Bárbara d'Oeste", "Santa Bárbara d'Oeste"),
                Arguments.of("Santa Bárbara d’Oeste", "Santa Bárbara d'Oeste"),
                Arguments.of("  São   Paulo ", "São Paulo"));
    }

    @Test
    @DisplayName("RS-16: só a cidade troca o apóstrofo: título e local guardam o apóstrofo como veio")
    void criar_deveGuardarOApostrofoDoTituloEDoLocalComoVeio() {
        criarChegaAGravar();
        OportunidadeRequest pedido = new Pedido()
                .com("titulo", "Oficina d’Arte para iniciantes")
                .com("local", "Praça d’Ajuda, 10")
                .montar();

        service.criar(pedido, ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "titulo")).isEqualTo("Oficina d’Arte para iniciantes");
        assertThat(campo(gravada, "local")).isEqualTo("Praça d’Ajuda, 10");
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"PRESENCIAL", "HIBRIDA"})
    @DisplayName("RF-11 / CA-7: com PRESENCIAL ou HIBRIDA, o local é obrigatório")
    void criar_deveExigirLocal_quandoPresencialOuHibrida(String modalidade) {
        sessaoDaOrganizacao(aprovada());

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criar(new Pedido().com("modalidade", modalidade).com("local", null).montar(), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "local", MENSAGEM_SEM_LOCAL);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-11 / CA-7: com ONLINE, o local enviado é descartado e gravado nulo")
    void criar_deveDescartarLocal_quandoOnline() {
        criarChegaAGravar();

        OportunidadeResponse resposta = service.criar(new Pedido().com("modalidade", "ONLINE").com("local", "abc").montar(),
                ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "modalidade")).isEqualTo(Modalidade.ONLINE);
        assertThat(campo(gravada, "local")).isNull();
        assertThat(resposta.local()).isNull();
    }

    @Test
    @DisplayName("RF-11 / CA-3: prazo anterior a hoje lança erro no campo prazo e nada é gravado")
    void criar_deveRecusarPrazoNoPassado() {
        sessaoDaOrganizacao(aprovada());

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criar(pedidoCom("prazo", HOJE.minusDays(1)), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "prazo", MENSAGEM_PRAZO_PASSADO);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    static Stream<Arguments> datasAlemDoTeto() {
        return Stream.of(
                Arguments.of("criar", "prazo", LocalDate.of(2027, 12, 2), MENSAGEM_TETO_PRAZO),
                Arguments.of("criar", "inicio", LocalDateTime.of(2027, 12, 2, 0, 0), MENSAGEM_TETO_INICIO),
                Arguments.of("atualizar", "prazo", LocalDate.of(2027, 12, 2), MENSAGEM_TETO_PRAZO),
                Arguments.of("atualizar", "inicio", LocalDateTime.of(2027, 12, 2, 0, 0), MENSAGEM_TETO_INICIO));
    }

    @ParameterizedTest(name = "{0}: {1} {2}")
    @MethodSource("datasAlemDoTeto")
    @DisplayName("RS-16: prazo ou início a mais de 1 ano no futuro responde 400 no campo (RF-11 / CA-12)")
    void criarEAtualizar_devemRecusarDataAlemDoTeto(String operacao, String campo, Object valor, String mensagem) {
        Executable chamada;
        if ("criar".equals(operacao)) {
            sessaoDaOrganizacao(aprovada());
            chamada = () -> service.criar(pedidoCom(campo, valor), ID_DA_RESPONSAVEL);
        } else {
            when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(daOrganizacao()));
            chamada = () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom(campo, valor), ID_DA_RESPONSAVEL);
        }

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, chamada);

        assertCampoInvalido(erro, campo, mensagem);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"criar", "atualizar"})
    @DisplayName("RF-11 / CA-12: o prazo de hoje mais 1 ano e o início até o fim desse dia são aceitos")
    void criarEAtualizar_devemAceitarOsLimitesDoTeto(String operacao) {
        OportunidadeRequest pedido = new Pedido()
                .com("prazo", LocalDate.of(2027, 12, 1))
                .com("inicio", LocalDateTime.of(2027, 12, 1, 23, 59))
                .montar();
        if ("criar".equals(operacao)) {
            criarChegaAGravar();
            assertThatCode(() -> service.criar(pedido, ID_DA_RESPONSAVEL)).doesNotThrowAnyException();
        } else {
            atualizarChegaAGravar();
            assertThatCode(() -> service.atualizar(ID_DA_OPORTUNIDADE, pedido, ID_DA_RESPONSAVEL)).doesNotThrowAnyException();
        }
        verify(oportunidadeRepository).saveAndFlush(any(Oportunidade.class));
    }

    @ParameterizedTest(name = "início {0}")
    @ValueSource(strings = {"2026-11-30T09:00", "2026-12-01T09:00", "2026-12-01T09:59"})
    @DisplayName("RF-11 / CA-8, RS-34: publicar com início anterior ao instante do servidor lança erro no campo inicio")
    void criar_deveRecusarInicioNoPassado(String inicio) {
        sessaoDaOrganizacao(aprovada());

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criar(pedidoCom("inicio", LocalDateTime.parse(inicio)), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "inicio", MENSAGEM_INICIO_PASSADO);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    @ParameterizedTest(name = "início {0}")
    @ValueSource(strings = {"2026-12-01T10:00", "2026-12-01T11:00"})
    @DisplayName("RF-11 / CA-8: publicar com início igual ou posterior ao instante do servidor é aceito")
    void criar_deveAceitarInicioAPartirDeAgora(String inicio) {
        criarChegaAGravar();

        service.criar(pedidoCom("inicio", LocalDateTime.parse(inicio)), ID_DA_RESPONSAVEL);

        assertThat(campo(oportunidadeGravada(), "inicio")).isEqualTo(LocalDateTime.parse(inicio));
    }

    @Test
    @DisplayName("RF-11 / CA-4, CA-14: categoria que não existe lança erro em categoriaId e nada é gravado")
    void criar_deveRecusarCategoriaInexistente() {
        sessaoDaOrganizacao(aprovada());
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.empty());

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criar(pedidoValido(), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "categoriaId", MENSAGEM_CATEGORIA_REMOVIDA);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"curso gratuito de informatica basica", "Curso gratuito de informática básica!",
            "CURSO GRATUITO DE INFORMÁTICA BÁSICA", "Curso-gratuito-de-informática-básica"})
    @DisplayName("RS-16: título de mesma chave entre as disponíveis da mesma organização responde conflito e nada é gravado (RF-11 / CA-13)")
    void criar_deveLancarConflitoComOTituloGravado_quandoChaveJaExiste(String titulo) {
        sessaoDaOrganizacao(aprovada());
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria()));
        when(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(ID_DA_ORGANIZACAO, CHAVE_DO_TITULO))
                .thenReturn(Optional.of(oportunidade(77L, aprovada(), TITULO)));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.criar(pedidoCom("titulo", titulo), ID_DA_RESPONSAVEL));

        // o título citado é o gravado, não o do pedido
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_TITULO_REPETIDO);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RS-16: a própria oportunidade, a removida, a de outra organização e o título com outro número não contam (RF-11 / CA-13)")
    void tituloRepetido_deveConsiderarSoAsOutrasDisponiveisDaOrganizacaoDaSessao() {
        // o número faz parte da chave: "— turma 2" é outra chave, e a consulta não encontra nada
        criarChegaAGravar();
        service.criar(pedidoCom("titulo", TITULO + " — turma 2"), ID_DA_RESPONSAVEL);
        // a removida e a de outra organização ficam fora pela própria consulta: só a organização da sessão, só RemovidaFalse
        verify(oportunidadeRepository).findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(ID_DA_ORGANIZACAO, CHAVE_DO_TITULO + "turma2");
        verify(oportunidadeRepository, never()).findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(eq(ID_DA_OUTRA_ORGANIZACAO), anyString());
        assertThat(campo(oportunidadeGravada(), "chaveTitulo")).isEqualTo(CHAVE_DO_TITULO + "turma2");
    }

    @Test
    @DisplayName("RF-11 / CA-13: na edição, a própria oportunidade não conta, e mudar só a grafia do título é gravado")
    void atualizar_deveSeguir_quandoAOportunidadeDeMesmaChaveEAPropria() {
        Oportunidade existente = atualizarChegaAGravar();
        when(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(ID_DA_ORGANIZACAO, CHAVE_DO_TITULO))
                .thenReturn(Optional.of(existente));

        OportunidadeResponse resposta = service.atualizar(ID_DA_OPORTUNIDADE,
                pedidoCom("titulo", "Curso Gratuito de Informática Básica"), ID_DA_RESPONSAVEL);

        assertThat(resposta.titulo()).isEqualTo("Curso Gratuito de Informática Básica");
        assertThat(campo(oportunidadeGravada(), "chaveTitulo")).isEqualTo(CHAVE_DO_TITULO);
    }

    @Test
    @DisplayName("RF-11 / CA-13: editar uma oportunidade para o título de outra da mesma organização responde conflito e nada é gravado")
    void atualizar_deveLancarConflito_quandoOutraOportunidadeTemAChave() {
        Oportunidade existente = oportunidade(ID_DA_OPORTUNIDADE, aprovada(), "Oficina de currículo");
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(existente));
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria()));
        when(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(ID_DA_ORGANIZACAO, CHAVE_DO_TITULO))
                .thenReturn(Optional.of(oportunidade(77L, aprovada(), TITULO)));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("titulo", "curso gratuito de informatica basica"),
                        ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_TITULO_REPETIDO);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        assertThat(campo(existente, "titulo")).isEqualTo("Oficina de currículo");
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"criar", "atualizar"})
    @DisplayName("RS-23, RS-16: a corrida pelo título vira conflito, não erro interno (RF-11 / CA-13)")
    void gravacao_deveVirarConflitoGenerico_quandoOIndiceUnicoRecusa(String operacao) {
        Executable chamada;
        if ("criar".equals(operacao)) {
            criarChegaAGravar();
            chamada = () -> service.criar(pedidoValido(), ID_DA_RESPONSAVEL);
        } else {
            atualizarChegaAGravar();
            chamada = () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoValido(), ID_DA_RESPONSAVEL);
        }
        when(oportunidadeRepository.saveAndFlush(any(Oportunidade.class))).thenThrow(recusaDoTituloRepetido());

        ConflitoException erro = assertThrows(ConflitoException.class, chamada);

        // depois da recusa do banco, a transação não lê a outra: a mensagem não cita título
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_CORRIDA_DO_TITULO);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"criar", "atualizar"})
    @DisplayName("RS-23: categoria removida durante a publicação vira 400 em categoriaId, não erro interno (RF-11 / CA-14)")
    void gravacao_deveVirarErroEmCategoriaId_quandoAChaveEstrangeiraDaCategoriaRecusa(String operacao) {
        Executable chamada;
        if ("criar".equals(operacao)) {
            criarChegaAGravar();
            chamada = () -> service.criar(pedidoValido(), ID_DA_RESPONSAVEL);
        } else {
            atualizarChegaAGravar();
            chamada = () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoValido(), ID_DA_RESPONSAVEL);
        }
        when(oportunidadeRepository.saveAndFlush(any(Oportunidade.class))).thenThrow(recusaDaCategoriaRemovida());

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, chamada);

        assertCampoInvalido(erro, "categoriaId", MENSAGEM_CATEGORIA_REMOVIDA);
    }

    @Test
    @DisplayName("RS-23: outra recusa do banco não é convertida e segue como erro interno")
    void gravacao_deveRelancar_quandoARecusaEDeOutraRestricao() {
        criarChegaAGravar();
        when(oportunidadeRepository.saveAndFlush(any(Oportunidade.class))).thenThrow(recusaDeOutraRestricao());

        assertThrows(DataIntegrityViolationException.class, () -> service.criar(pedidoValido(), ID_DA_RESPONSAVEL));
    }

    // ---------- atualizar (UC-17) ----------

    @Test
    @DisplayName("RF-13 / CA-5: editar oportunidade removida ou inexistente lança não encontrado e nada é gravado")
    void atualizar_deveLancarNaoEncontrado_quandoRemovidaOuInexistente() {
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoValido(), ID_DA_RESPONSAVEL));

        verify(oportunidadeRepository, never()).saveAndFlush(any());
        verifyNoInteractions(categoriaRepository, inscricaoRepository);
    }

    @Test
    @DisplayName("RS-11: lança AcessoNegadoException quando a organização não é dona da oportunidade (RF-13 / CA-2)")
    void atualizar_deveNegar_quandoOrganizacaoNaoForDona() {
        Oportunidade deOutra = oportunidade(ID_DA_OPORTUNIDADE,
                organizacao(ID_DA_OUTRA_ORGANIZACAO, ID_DA_OUTRA_RESPONSAVEL, StatusOrganizacao.APROVADA), TITULO);
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(deOutra));

        assertThrows(AcessoNegadoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("vagas", 40), ID_DA_RESPONSAVEL));

        verify(oportunidadeRepository, never()).saveAndFlush(any());
        verifyNoInteractions(categoriaRepository, inscricaoRepository);
        assertThat(campo(deOutra, "vagas")).isEqualTo(30);
        assertThat(campo(deOutra, "editadaEm")).isNull();
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(value = StatusOrganizacao.class, names = {"PENDENTE", "REJEITADA"})
    @DisplayName("RS-13: organização dona que deixou de estar aprovada não edita (RF-13 / CA-6)")
    void atualizar_deveNegar_quandoDonaNaoEstaAprovada(StatusOrganizacao status) {
        Oportunidade existente = oportunidade(ID_DA_OPORTUNIDADE, organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, status), TITULO);
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(existente));

        assertThrows(AcessoNegadoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("vagas", 40), ID_DA_RESPONSAVEL));

        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-13 / CA-1: editar grava os novos valores e devolve a oportunidade atualizada")
    void atualizar_deveGravarOsNovosValores() {
        atualizarChegaAGravar();

        OportunidadeResponse resposta = service.atualizar(ID_DA_OPORTUNIDADE,
                new Pedido().com("vagas", 40).com("prazo", LocalDate.of(2027, 1, 15)).montar(), ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "vagas")).isEqualTo(40);
        assertThat(campo(gravada, "prazo")).isEqualTo(LocalDate.of(2027, 1, 15));
        assertThat(resposta.vagas()).isEqualTo(40);
        assertThat(resposta.prazo()).isEqualTo(LocalDate.of(2027, 1, 15));
    }

    @Test
    @DisplayName("RS-12: a edição nunca muda id, dona, criadaEm nem removida")
    void atualizar_naoDeveMudarCamposDeControle() {
        Oportunidade existente = atualizarChegaAGravar();
        Organizacao dona = (Organizacao) campo(existente, "organizacao");
        LocalDateTime criadaEm = (LocalDateTime) campo(existente, "criadaEm");

        service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("vagas", 40), ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "id")).isEqualTo(ID_DA_OPORTUNIDADE);
        assertThat(campo(gravada, "organizacao")).isSameAs(dona);
        assertThat(campo(gravada, "criadaEm")).isEqualTo(criadaEm);
        assertThat(campo(gravada, "removida")).isEqualTo(false);
    }

    @Test
    @DisplayName("RF-13, P-15: na edição, o início no passado é aceito")
    void atualizar_deveAceitarInicioNoPassado() {
        atualizarChegaAGravar();

        service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("inicio", LocalDateTime.of(2026, 11, 30, 9, 0)), ID_DA_RESPONSAVEL);

        assertThat(campo(oportunidadeGravada(), "inicio")).isEqualTo(LocalDateTime.of(2026, 11, 30, 9, 0));
    }

    // ---------- Fase 7: piso do início na edição (RF-13 / CA-14, RS-16, F7-2, FV-2, FV-3) ----------

    // a oportunidade de teste foi publicada (criadaEm) em 2026-11-20 às 09:00
    private static final String MENSAGEM_PISO_DO_INICIO =
            "O início não pode ser antes da publicação da oportunidade, em 20/11/2026. Escolha uma data a partir desse dia.";

    static Stream<LocalDateTime> iniciosAntesDaPublicacao() {
        return Stream.of(LocalDateTime.of(2026, 11, 19, 23, 59), LocalDate.MIN.atStartOfDay(),
                LocalDateTime.of(999, 12, 31, 10, 0));
    }

    @ParameterizedTest(name = "início {0}")
    @MethodSource("iniciosAntesDaPublicacao")
    @DisplayName("RF-13 / CA-14, RS-16: na edição, início anterior ao dia da publicação responde 400 no campo")
    void atualizar_deveRecusarInicioAnteriorAoDiaDaPublicacao(LocalDateTime inicio) {
        Oportunidade existente = atualizarChegaAGravar();

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("inicio", inicio), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "inicio", MENSAGEM_PISO_DO_INICIO);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        assertThat(campo(existente, "inicio")).isEqualTo(LocalDateTime.of(2027, 1, 5, 14, 0));
    }

    @Test
    @DisplayName("RF-13 / CA-14, RS-16: na edição, o início no dia da publicação, às 00:00, é aceito (FV-2)")
    void atualizar_deveAceitarInicioNoDiaDaPublicacao() {
        atualizarChegaAGravar();

        service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("inicio", LocalDateTime.of(2026, 11, 20, 0, 0)), ID_DA_RESPONSAVEL);

        assertThat(campo(oportunidadeGravada(), "inicio")).isEqualTo(LocalDateTime.of(2026, 11, 20, 0, 0));
    }

    @Test
    @DisplayName("RS-16: o início igual ao gravado não passa pelo piso (FV-3)")
    void atualizar_deveAceitarInicioIgualAoGravado_quandoAnteriorAPublicacao() {
        Oportunidade existente = atualizarChegaAGravar();
        // gravado antes desta fase, quando a P-15 deixava o início anterior à publicação
        ReflectionTestUtils.setField(existente, "inicio", LocalDateTime.of(2026, 11, 1, 10, 0));

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("inicio", LocalDateTime.of(2026, 11, 1, 10, 0))
                .com("vagas", 40).montar(), ID_DA_RESPONSAVEL);

        assertThat(campo(oportunidadeGravada(), "vagas")).isEqualTo(40);
    }

    @Test
    @DisplayName("RF-13 / CA-3: editar com prazo anterior a hoje lança erro no campo prazo e nada muda")
    void atualizar_deveRecusarPrazoNoPassado() {
        Oportunidade existente = daOrganizacao();
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(existente));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("prazo", LocalDate.of(2026, 11, 30)), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "prazo", MENSAGEM_PRAZO_PASSADO);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        assertThat(campo(existente, "prazo")).isEqualTo(LocalDate.of(2026, 12, 31));
    }

    @Test
    @DisplayName("RS-16: na edição, os textos também são normalizados e conferidos (RF-11 / CA-10, CA-11)")
    void atualizar_deveNormalizarEConferirOsTextos() {
        Oportunidade existente = atualizarChegaAGravar();

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("cidade", "Recife 2"), ID_DA_RESPONSAVEL));
        assertCampoInvalido(erro, "cidade", MENSAGEM_CIDADE_FORA_DA_LISTA);
        assertThat(campo(existente, "cidade")).isEqualTo("Recife");

        // cidade pela lista do IBGE: Santa Bárbara d'Oeste é de SP
        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("cidade", " Santa Bárbara d’Oeste​ ").com("uf", "SP").montar(),
                ID_DA_RESPONSAVEL);
        assertThat(campo(oportunidadeGravada(), "cidade")).isEqualTo("Santa Bárbara d'Oeste");
    }

    @Test
    @DisplayName("RF-11 / CA-7: na edição com ONLINE, o local é descartado e gravado nulo")
    void atualizar_deveDescartarLocal_quandoOnline() {
        atualizarChegaAGravar();

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("modalidade", "ONLINE").montar(), ID_DA_RESPONSAVEL);

        assertThat(campo(oportunidadeGravada(), "local")).isNull();
    }

    @Test
    @DisplayName("RF-11 / CA-14: na edição, categoria que não existe lança erro em categoriaId e nada muda")
    void atualizar_deveRecusarCategoriaInexistente() {
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(daOrganizacao()));
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.empty());

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoValido(), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "categoriaId", MENSAGEM_CATEGORIA_REMOVIDA);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("RF-13 / CA-4: reduzir as vagas abaixo das inscrições aceitas lança conflito e nada muda; igual ao número é aceito")
    void atualizar_deveConferirAsVagasContraAsInscricoesAceitas() {
        Oportunidade existente = atualizarChegaAGravar();
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(3L);

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("vagas", 2), ID_DA_RESPONSAVEL));
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_VAGAS);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        assertThat(campo(existente, "vagas")).isEqualTo(30);

        service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("vagas", 3), ID_DA_RESPONSAVEL);
        assertThat(campo(oportunidadeGravada(), "vagas")).isEqualTo(3);
    }

    // ---------- trava com inscrição aceita (UC-17, fatia 5; RF-13 / CA-8, RS-48) ----------

    static Stream<Arguments> camposTravados() {
        return Stream.of(
                Arguments.of("local", "Rua do Hospício, 200 — Boa Vista"),
                Arguments.of("cidade", "Olinda"),
                Arguments.of("uf", "PB"),
                Arguments.of("inicio", LocalDateTime.of(2027, 1, 6, 14, 0)),
                Arguments.of("modalidade", "HIBRIDA"));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("camposTravados")
    @DisplayName("RS-48: com inscrição aceita, mudar local, cidade, UF, início ou modalidade responde 409 e nada é gravado (RF-13 / CA-8)")
    void atualizar_deveLancarConflito_quandoHaAceitaEMudaLocalCidadeUfInicioOuModalidade(String campoTravado, Object valor) {
        Oportunidade existente = atualizarChegaAGravar();
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(1L);

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom(campoTravado, valor), ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_TRAVA);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        assertThat(campo(existente, "local")).isEqualTo(LOCAL);
        assertThat(campo(existente, "cidade")).isEqualTo("Recife");
        assertThat(campo(existente, "uf")).isEqualTo(Uf.PE);
        assertThat(campo(existente, "inicio")).isEqualTo(LocalDateTime.of(2027, 1, 5, 14, 0));
        assertThat(campo(existente, "modalidade")).isEqualTo(Modalidade.PRESENCIAL);
        assertThat(campo(existente, "editadaEm")).isNull();
    }

    @Test
    @DisplayName("RF-13 / CA-8, RS-48: com inscrição aceita, os outros campos são gravados, e o local que só muda de grafia não é mudança")
    void atualizar_deveGravarOsOutrosCampos_quandoHaAceitaELocalSoMudaDeGrafia() {
        atualizarChegaAGravar();
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(2L);
        OportunidadeRequest pedido = new Pedido().com("titulo", "Oficina de currículo para iniciantes")
                .com("descricao", "Oficina gratuita para montar o primeiro currículo, com computador.")
                .com("vagas", 40)
                .com("local", "  Rua da Aurora,   100 — Boa Vista ").montar();

        service.atualizar(ID_DA_OPORTUNIDADE, pedido, ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "titulo")).isEqualTo("Oficina de currículo para iniciantes");
        assertThat(campo(gravada, "vagas")).isEqualTo(40);
        assertThat(campo(gravada, "local")).isEqualTo(LOCAL);
        assertThat(campo(gravada, "editadaEm")).isEqualTo(AGORA);
    }

    @Test
    @DisplayName("RF-13 / CA-8, RS-48: com inscrição aceita e modalidade ONLINE, o local enviado é descartado antes da comparação e não é mudança")
    void atualizar_deveGravar_quandoHaAceitaOnlineELocalEnviado() {
        Oportunidade existente = atualizarChegaAGravar();
        ReflectionTestUtils.setField(existente, "modalidade", Modalidade.ONLINE);
        ReflectionTestUtils.setField(existente, "local", null);
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(1L);

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("modalidade", "ONLINE").com("vagas", 35).montar(), ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "local")).isNull();
        assertThat(campo(gravada, "vagas")).isEqualTo(35);
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("camposTravados")
    @DisplayName("RF-13 / CA-8, RS-48: sem inscrição aceita, local, cidade, UF, início e modalidade mudam")
    void atualizar_deveGravarLocalInicioEModalidade_quandoNaoHaAceita(String campoTravado, Object valor) {
        atualizarChegaAGravar();
        Pedido pedido = new Pedido().com(campoTravado, valor);
        if ("uf".equals(campoTravado)) {
            // cidade pela lista do IBGE: trocar a UF exige uma cidade dela (PB)
            pedido.com("cidade", "João Pessoa");
        }

        service.atualizar(ID_DA_OPORTUNIDADE, pedido.montar(), ID_DA_RESPONSAVEL);

        Object esperado = switch (campoTravado) {
            case "modalidade" -> Modalidade.valueOf((String) valor);
            case "uf" -> Uf.valueOf((String) valor);
            default -> valor;
        };
        assertThat(campo(oportunidadeGravada(), campoTravado)).isEqualTo(esperado);
    }

    @Test
    @DisplayName("RS-48: inscrição pendente ou recusada não trava a edição")
    void atualizar_deveGravarLocalInicioEModalidade_quandoSoHaPendentesERecusadas() {
        atualizarChegaAGravar();
        lenient().when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.PENDENTE)).thenReturn(4L);
        lenient().when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.RECUSADA)).thenReturn(2L);
        OportunidadeRequest pedido = new Pedido().com("local", "Rua do Hospício, 200 — Boa Vista")
                .com("inicio", LocalDateTime.of(2027, 1, 6, 14, 0))
                .com("modalidade", "HIBRIDA").montar();

        service.atualizar(ID_DA_OPORTUNIDADE, pedido, ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "local")).isEqualTo("Rua do Hospício, 200 — Boa Vista");
        assertThat(campo(gravada, "inicio")).isEqualTo(LocalDateTime.of(2027, 1, 6, 14, 0));
        assertThat(campo(gravada, "modalidade")).isEqualTo(Modalidade.HIBRIDA);
        assertThat(campo(gravada, "editadaEm")).isEqualTo(AGORA);
    }

    @Test
    @DisplayName("RS-48: edição recusada e remoção não gravam editadaEm")
    void edicaoRecusadaERemocao_naoDevemGravarEditadaEm() {
        Oportunidade existente = atualizarChegaAGravar();
        when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA)).thenReturn(3L);

        assertThrows(ConflitoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("vagas", 2), ID_DA_RESPONSAVEL));
        assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("titulo", "12345"), ID_DA_RESPONSAVEL));
        assertThat(campo(existente, "editadaEm")).isNull();

        when(usuarioRepository.findById(ID_DA_RESPONSAVEL)).thenReturn(Optional.of(usuario(ID_DA_RESPONSAVEL, Perfil.ORGANIZACAO)));
        service.remover(ID_DA_OPORTUNIDADE, null, ID_DA_RESPONSAVEL);

        assertThat(campo(existente, "removida")).isEqualTo(true);
        assertThat(campo(existente, "editadaEm")).isNull();
    }

    // ---------- remover (UC-18; RS-50) ----------

    private Oportunidade removerEncontra(Oportunidade oportunidade, Usuario quemPede) {
        when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.of(oportunidade));
        when(usuarioRepository.findById(quemPede.getId())).thenReturn(Optional.of(quemPede));
        // UC-18 (rodada 1 do /gate): a remoção grava a oportunidade com saveAndFlush, por causa da versão
        lenient().when(oportunidadeRepository.saveAndFlush(any(Oportunidade.class))).thenAnswer(chamada -> chamada.getArgument(0));
        return oportunidade;
    }

    @Test
    @DisplayName("RS-50: o ADMIN remover registra a ação REMOVIDA, com autor, perfil ADMIN, data, título e motivo")
    void remover_peloAdmin_deveMarcarRemovidaERegistrar() {
        Oportunidade oportunidade = removerEncontra(daOrganizacao(), usuario(ID_DO_ADMIN, Perfil.ADMIN));
        // o motivo do ADMIN não é aparado nem normalizado (RF-18 / CA-3)
        String motivo = "  " + MOTIVO_DO_ADMIN + "  ";

        service.remover(ID_DA_OPORTUNIDADE, new RemocaoOportunidadeRequest(motivo), ID_DO_ADMIN);

        assertThat(campo(oportunidade, "removida")).isEqualTo(true);
        // RS-50: primeiro a oportunidade, com saveAndFlush (409 se a versão mudou), e só depois o registro
        InOrder ordem = inOrder(oportunidadeRepository, decisaoOportunidadeRepository);
        ordem.verify(oportunidadeRepository).saveAndFlush(oportunidade);
        ordem.verify(decisaoOportunidadeRepository).save(any(DecisaoOportunidade.class));
        DecisaoOportunidade registro = registroGravado();
        assertThat(campo(registro, "oportunidade")).isSameAs(oportunidade);
        assertThat(campo(registro, "acao")).isEqualTo(AcaoOportunidade.REMOVIDA);
        assertThat(campo(registro, "autorId")).isEqualTo(ID_DO_ADMIN);
        assertThat(campo(registro, "autorPerfil")).isEqualTo(Perfil.ADMIN);
        assertThat(campo(registro, "decididoEm")).isEqualTo(AGORA);
        assertThat(campo(registro, "titulo")).isEqualTo(TITULO);
        assertThat(campo(registro, "motivo")).isEqualTo(motivo);
    }

    static Stream<Arguments> corposDaDona() {
        return Stream.of(
                Arguments.of("sem corpo", null),
                Arguments.of("corpo vazio", new RemocaoOportunidadeRequest(null)),
                Arguments.of("com motivo", new RemocaoOportunidadeRequest("Não vamos mais oferecer esta turma.")));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("corposDaDona")
    @DisplayName("RS-50: a dona remover registra a ação REMOVIDA, com autor, perfil ORGANIZACAO, data e título, sem motivo")
    void remover_pelaDona_deveMarcarRemovidaERegistrarSemMotivo(String caso, RemocaoOportunidadeRequest corpo) {
        Oportunidade oportunidade = removerEncontra(daOrganizacao(), usuario(ID_DA_RESPONSAVEL, Perfil.ORGANIZACAO));

        service.remover(ID_DA_OPORTUNIDADE, corpo, ID_DA_RESPONSAVEL);

        assertThat(campo(oportunidade, "removida")).isEqualTo(true);
        DecisaoOportunidade registro = registroGravado();
        assertThat(campo(registro, "acao")).isEqualTo(AcaoOportunidade.REMOVIDA);
        assertThat(campo(registro, "autorId")).isEqualTo(ID_DA_RESPONSAVEL);
        assertThat(campo(registro, "autorPerfil")).isEqualTo(Perfil.ORGANIZACAO);
        assertThat(campo(registro, "decididoEm")).isEqualTo(AGORA);
        assertThat(campo(registro, "titulo")).isEqualTo(TITULO);
        assertThat(campo(registro, "motivo")).isNull();
    }

    @ParameterizedTest(name = "{0}")
    @EnumSource(value = StatusOrganizacao.class, names = {"PENDENTE", "REJEITADA"})
    @DisplayName("RS-13, P-8: a dona remove em qualquer status")
    void remover_pelaDona_devePermitirEmQualquerStatus(StatusOrganizacao status) {
        Oportunidade oportunidade = removerEncontra(
                oportunidade(ID_DA_OPORTUNIDADE, organizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL, status), TITULO),
                usuario(ID_DA_RESPONSAVEL, Perfil.ORGANIZACAO));

        service.remover(ID_DA_OPORTUNIDADE, null, ID_DA_RESPONSAVEL);

        assertThat(campo(oportunidade, "removida")).isEqualTo(true);
        verify(decisaoOportunidadeRepository).save(any(DecisaoOportunidade.class));
    }

    static Stream<Arguments> motivosInvalidosDoAdmin() {
        return Stream.of(
                Arguments.of("sem corpo", null, MENSAGEM_SEM_MOTIVO),
                Arguments.of("motivo ausente", new RemocaoOportunidadeRequest(null), MENSAGEM_SEM_MOTIVO),
                Arguments.of("motivo vazio", new RemocaoOportunidadeRequest(""), MENSAGEM_SEM_MOTIVO),
                Arguments.of("motivo só de espaços", new RemocaoOportunidadeRequest("            "), MENSAGEM_SEM_MOTIVO),
                // code-review da rodada 1 do /gate: o U+00A0 passa no isBlank e enchia o mínimo de 10
                Arguments.of("motivo só com 10 U+00A0", new RemocaoOportunidadeRequest(ESPACO_QUE_NAO_QUEBRA.repeat(10)),
                        MENSAGEM_SEM_MOTIVO),
                Arguments.of("motivo com 9 caracteres", new RemocaoOportunidadeRequest("123456789"), MENSAGEM_TAMANHO_MOTIVO),
                Arguments.of("motivo curto com espaços nas pontas", new RemocaoOportunidadeRequest(" Golpe "), MENSAGEM_TAMANHO_MOTIVO),
                Arguments.of("motivo com 501 caracteres", new RemocaoOportunidadeRequest("a".repeat(501)), MENSAGEM_TAMANHO_MOTIVO));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("motivosInvalidosDoAdmin")
    @DisplayName("RS-50: o ADMIN sem motivo válido não remove nem registra (RF-18 / CA-3)")
    void remover_peloAdmin_deveRecusarMotivoInvalido(String caso, RemocaoOportunidadeRequest corpo, String mensagem) {
        Oportunidade oportunidade = removerEncontra(daOrganizacao(), usuario(ID_DO_ADMIN, Perfil.ADMIN));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.remover(ID_DA_OPORTUNIDADE, corpo, ID_DO_ADMIN));

        assertCampoInvalido(erro, "motivo", mensagem);
        assertThat(campo(oportunidade, "removida")).isEqualTo(false);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        verify(oportunidadeRepository, never()).save(any());
        verifyNoInteractions(decisaoOportunidadeRepository);
    }

    @Test
    @DisplayName("RF-18 / CA-3: o motivo do ADMIN vale no valor bruto: 10 caracteres contando os espaços das pontas são aceitos")
    void remover_peloAdmin_deveContarOMotivoSemAparar() {
        removerEncontra(daOrganizacao(), usuario(ID_DO_ADMIN, Perfil.ADMIN));

        service.remover(ID_DA_OPORTUNIDADE, new RemocaoOportunidadeRequest(" Golpe!!! "), ID_DO_ADMIN);

        assertThat(campo(registroGravado(), "motivo")).isEqualTo(" Golpe!!! ");
    }

    static Stream<Arguments> remocoesRecusadas() {
        return Stream.of(
                Arguments.of("oportunidade inexistente ou já removida, pela dona", ID_DA_RESPONSAVEL, NaoEncontradoException.class),
                Arguments.of("oportunidade inexistente ou já removida, pelo ADMIN", ID_DO_ADMIN, NaoEncontradoException.class),
                Arguments.of("organização que não é a dona", ID_DA_OUTRA_RESPONSAVEL, AcessoNegadoException.class),
                Arguments.of("CIDADAO", ID_DO_CIDADAO, AcessoNegadoException.class),
                Arguments.of("ADMIN sem motivo", ID_DO_ADMIN, CampoInvalidoException.class));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("remocoesRecusadas")
    @DisplayName("RS-50: tentativa recusada não deixa registro (RF-14 / CA-3, CA-5, CA-6; RF-18 / CA-5)")
    void remover_recusado_naoDeveDeixarRegistro(String caso, Long quemPede, Class<? extends RuntimeException> esperada) {
        Oportunidade oportunidade = daOrganizacao();
        if (caso.startsWith("oportunidade inexistente")) {
            when(oportunidadeRepository.findByIdAndRemovidaFalse(ID_DA_OPORTUNIDADE)).thenReturn(Optional.empty());
        } else {
            Perfil perfil = quemPede.equals(ID_DO_ADMIN) ? Perfil.ADMIN
                    : quemPede.equals(ID_DO_CIDADAO) ? Perfil.CIDADAO : Perfil.ORGANIZACAO;
            removerEncontra(oportunidade, usuario(quemPede, perfil));
        }
        RemocaoOportunidadeRequest corpo = caso.equals("ADMIN sem motivo") ? null
                : new RemocaoOportunidadeRequest(MOTIVO_DO_ADMIN);

        assertThrows(esperada, () -> service.remover(ID_DA_OPORTUNIDADE, corpo, quemPede));

        assertThat(campo(oportunidade, "removida")).isEqualTo(false);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        verify(oportunidadeRepository, never()).save(any());
        verifyNoInteractions(decisaoOportunidadeRepository);
    }

    @Test
    @DisplayName("RS-50, RS-23: a falha ao gravar o registro não é tratada, para a transação desfazer a remoção")
    void remover_devePropagarFalha_quandoRegistroNaoEGravado() {
        removerEncontra(daOrganizacao(), usuario(ID_DO_ADMIN, Perfil.ADMIN));
        doThrow(new DataAccessResourceFailureException("falha simulada no histórico"))
                .when(decisaoOportunidadeRepository).save(any(DecisaoOportunidade.class));

        assertThrows(DataAccessResourceFailureException.class,
                () -> service.remover(ID_DA_OPORTUNIDADE, new RemocaoOportunidadeRequest(MOTIVO_DO_ADMIN), ID_DO_ADMIN));
    }

    // ---------- trava otimista (UC-17, UC-18; RS-50, rodada 1 do /gate) ----------

    /** A falha de versão como o Spring Data JPA a entrega no saveAndFlush (subclasse de OptimisticLockingFailureException). */
    private static ObjectOptimisticLockingFailureException versaoMudou() {
        return new ObjectOptimisticLockingFailureException(Oportunidade.class, ID_DA_OPORTUNIDADE);
    }

    @Test
    @DisplayName("RS-50: edição que leu antes da remoção recebe 409 e a oportunidade continua removida")
    void atualizar_deveLancarConflito_quandoAVersaoMudouEntreALeituraEAGravacao() {
        atualizarChegaAGravar();
        // a remoção gravou primeiro: o saveAndFlush da cópia lida antes falha pela versão, e nada é gravado
        when(oportunidadeRepository.saveAndFlush(any(Oportunidade.class))).thenThrow(versaoMudou());

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("vagas", 40), ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_VERSAO_MUDOU);
        verifyNoInteractions(decisaoOportunidadeRepository);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"ADMIN", "ORGANIZACAO"})
    @DisplayName("RS-50: duas remoções simultâneas deixam um registro só")
    void remover_deveLancarConflitoSemRegistrar_quandoOutraGravacaoMudouAVersao(String perfil) {
        Long quemPede = "ADMIN".equals(perfil) ? ID_DO_ADMIN : ID_DA_RESPONSAVEL;
        removerEncontra(daOrganizacao(), usuario(quemPede, Perfil.valueOf(perfil)));
        // a outra remoção (ou uma edição) gravou entre a leitura e a gravação desta
        when(oportunidadeRepository.saveAndFlush(any(Oportunidade.class))).thenThrow(versaoMudou());
        RemocaoOportunidadeRequest corpo = "ADMIN".equals(perfil) ? new RemocaoOportunidadeRequest(MOTIVO_DO_ADMIN) : null;

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.remover(ID_DA_OPORTUNIDADE, corpo, quemPede));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_VERSAO_MUDOU);
        // o registro só é inserido depois do saveAndFlush aceito: a remoção que perde não registra
        verify(decisaoOportunidadeRepository, never()).save(any());
    }

    // ---------- listarMinhas (UC-16) ----------

    private static DecisaoOportunidade remocaoPeloAdmin(Long id, Oportunidade oportunidade, LocalDateTime quando, String motivo) {
        DecisaoOportunidade registro = new DecisaoOportunidade();
        ReflectionTestUtils.setField(registro, "id", id);
        ReflectionTestUtils.setField(registro, "oportunidade", oportunidade);
        ReflectionTestUtils.setField(registro, "acao", AcaoOportunidade.REMOVIDA);
        ReflectionTestUtils.setField(registro, "autorId", ID_DO_ADMIN);
        ReflectionTestUtils.setField(registro, "autorPerfil", Perfil.ADMIN);
        ReflectionTestUtils.setField(registro, "decididoEm", quando);
        ReflectionTestUtils.setField(registro, "titulo", campo(oportunidade, "titulo"));
        ReflectionTestUtils.setField(registro, "motivo", motivo);
        return registro;
    }

    private static Collection<Long> contem(Long id) {
        return argThat(ids -> ids != null && ids.contains(id));
    }

    @Test
    @DisplayName("RS-26, RF-12 / CA-5: o sort do cliente é descartado e a ordem é a da criação")
    void listarMinhas_deveDescartarOSortDoClienteEFixarAOrdemDaCriacao() {
        sessaoDaOrganizacao(aprovada());
        when(oportunidadeRepository.listarDaOrganizacao(eq(ID_DA_ORGANIZACAO), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of()));

        service.listarMinhas(ID_DA_RESPONSAVEL, PageRequest.of(1, 20, Sort.by("titulo")));

        ArgumentCaptor<Pageable> pedida = ArgumentCaptor.forClass(Pageable.class);
        verify(oportunidadeRepository).listarDaOrganizacao(eq(ID_DA_ORGANIZACAO), pedida.capture());
        assertThat(pedida.getValue().getPageNumber()).isEqualTo(1);
        assertThat(pedida.getValue().getPageSize()).isEqualTo(20);
        assertThat(pedida.getValue().getSort()).isEqualTo(Sort.by(Sort.Order.desc("criadaEm"), Sort.Order.desc("id")));
    }

    @Test
    @DisplayName("RS-11: as listagens próprias só trazem registros do dono (RF-12 / CA-1)")
    void listarMinhas_deveConsultarSoAOrganizacaoDaSessao() {
        sessaoDaOrganizacao(aprovada());
        Oportunidade aberta = daOrganizacao();
        Oportunidade encerrada = oportunidade(51L, aprovada(), "Oficina de currículo");
        ReflectionTestUtils.setField(encerrada, "prazo", HOJE.minusDays(1));
        when(oportunidadeRepository.listarDaOrganizacao(eq(ID_DA_ORGANIZACAO), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(aberta, encerrada)));

        Page<MinhaOportunidadeResponse> pagina = service.listarMinhas(ID_DA_RESPONSAVEL, PageRequest.of(0, 20));

        assertThat(pagina.getContent()).extracting(MinhaOportunidadeResponse::id).containsExactly(ID_DA_OPORTUNIDADE, 51L);
        assertThat(pagina.getContent()).extracting(MinhaOportunidadeResponse::aberta).containsExactly(true, false);
        verify(oportunidadeRepository, never()).listarDaOrganizacao(eq(ID_DA_OUTRA_ORGANIZACAO), any());
        // sem removida na página, o histórico não é lido
        verifyNoInteractions(decisaoOportunidadeRepository);
    }

    @Test
    @DisplayName("RS-50: a removida pelo ADMIN vem com a data e o motivo do registro; as não removidas, sem (RF-12 / CA-3)")
    void listarMinhas_deveTrazerDataEMotivoDaRemocaoPeloAdmin() {
        sessaoDaOrganizacao(aprovada());
        Oportunidade disponivel = daOrganizacao();
        Oportunidade removida = oportunidade(52L, aprovada(), "Mutirão de emissão de documentos");
        ReflectionTestUtils.setField(removida, "removida", true);
        LocalDateTime removidaEm = LocalDateTime.of(2026, 12, 1, 9, 30);
        when(oportunidadeRepository.listarDaOrganizacao(eq(ID_DA_ORGANIZACAO), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(disponivel, removida)));
        // com a trava otimista (ADR-038) a segunda remoção simultânea recebe 409 e não grava; se houver dois registros, vale o de menor id
        when(decisaoOportunidadeRepository.findByOportunidadeIdInAndAutorPerfil(contem(52L), eq(Perfil.ADMIN))).thenReturn(List.of(
                remocaoPeloAdmin(91L, removida, removidaEm.plusSeconds(1), "Motivo do segundo registro, que não vale."),
                remocaoPeloAdmin(90L, removida, removidaEm, MOTIVO_DO_ADMIN)));

        Page<MinhaOportunidadeResponse> pagina = service.listarMinhas(ID_DA_RESPONSAVEL, PageRequest.of(0, 20));

        MinhaOportunidadeResponse primeiro = pagina.getContent().get(0);
        MinhaOportunidadeResponse segundo = pagina.getContent().get(1);
        assertThat(primeiro.removidaPeloAdminEm()).isNull();
        assertThat(primeiro.motivoRemocao()).isNull();
        assertThat(segundo.id()).isEqualTo(52L);
        assertThat(segundo.removidaPeloAdminEm()).isEqualTo(removidaEm);
        assertThat(segundo.motivoRemocao()).isEqualTo(MOTIVO_DO_ADMIN);
        // uma consulta ao histórico para a página inteira
        verify(decisaoOportunidadeRepository).findByOportunidadeIdInAndAutorPerfil(any(), eq(Perfil.ADMIN));
    }

    // ---------- buscar (UC-10; busca ampliada: RF-15 / CA-14, CA-16, CA-17; RS-16, RS-26, RS-56) ----------

    private static final String MENSAGEM_TEXTO_CURTO = "Digite pelo menos 2 letras ou apague o campo.";
    private static final String MENSAGEM_TEXTO_LONGO = "Use no máximo 80 letras.";

    /** As seis categorias da V2, como findAllByOrderByNomeAsc as devolve (ordem do nome). */
    private static List<Categoria> categoriasDaV2() {
        String[][] nomes = {{"6", "Emprego e renda"}, {"1", "Documentação e cidadania"}, {"5", "Empreendedorismo"},
                {"4", "Inclusão digital"}, {"3", "Qualificação profissional"}, {"2", "Orientação jurídica"}};
        List<Categoria> categorias = new java.util.ArrayList<>();
        for (String[] nome : nomes) {
            Categoria categoria = new Categoria();
            ReflectionTestUtils.setField(categoria, "id", Long.valueOf(nome[0]));
            ReflectionTestUtils.setField(categoria, "nome", nome[1]);
            categorias.add(categoria);
        }
        categorias.sort(java.util.Comparator.comparing(Categoria::getNome));
        return categorias;
    }

    private void repositorioDaBuscaResponde() {
        when(oportunidadeRepository.buscarDisponiveisAbertas(any(), any(), anyList(), any(LocalDate.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of()));
    }

    /** Os termos que a consulta recebeu, na única chamada ao repositório. */
    @SuppressWarnings("unchecked")
    private List<TermoDaBusca> termosDaConsulta() {
        ArgumentCaptor<List<TermoDaBusca>> termos = ArgumentCaptor.forClass(List.class);
        verify(oportunidadeRepository).buscarDisponiveisAbertas(any(), any(), termos.capture(), eq(HOJE), any(Pageable.class));
        return termos.getValue();
    }

    private List<TermoDaBusca> buscarTexto(String texto) {
        when(categoriaRepository.findAllByOrderByNomeAsc()).thenReturn(categoriasDaV2());
        repositorioDaBuscaResponde();
        service.buscar(null, null, texto, PageRequest.of(0, 20));
        return termosDaConsulta();
    }

    @Test
    @DisplayName("RF-15 / CA-14: buscar apara o texto, lê as categorias, pede os termos e os passa ao repositório; sem texto, passa a lista vazia e não lê as categorias")
    void buscar_deveApararLerAsCategoriasPedirOsTermosEPassarAoRepositorio() {
        List<Categoria> categorias = categoriasDaV2();
        when(categoriaRepository.findAllByOrderByNomeAsc()).thenReturn(categorias);
        List<TermoDaBusca> termos = List.of(new TermoDaBusca("oficina", Set.of(), Set.of()));
        doReturn(termos).when(sinonimos).termos("oficina", categorias);
        repositorioDaBuscaResponde();

        // RS-26: o sort do cliente não passa; a ordem é a da consulta
        service.buscar(ID_DA_CATEGORIA, PublicoPrioritario.MULHERES, "  oficina ", PageRequest.of(2, 30, Sort.by("titulo")));

        verify(sinonimos).termos("oficina", categorias);
        verify(oportunidadeRepository).buscarDisponiveisAbertas(ID_DA_CATEGORIA, PublicoPrioritario.MULHERES, termos, HOJE,
                PageRequest.of(2, 30));

        // só as pontas e o apóstrofo: os espaços do meio chegam ao dicionário como vieram, o tipográfico como o comum
        doReturn(List.of()).when(sinonimos).termos("curso  d'ávila", categorias);
        service.buscar(null, null, " curso  d’ávila ", PageRequest.of(0, 20));
        verify(sinonimos).termos("curso  d'ávila", categorias);

        // sem texto: nem categorias nem dicionário, e a lista de termos vazia
        service.buscar(null, PublicoPrioritario.GERAL, null, PageRequest.of(0, 20));
        verify(oportunidadeRepository).buscarDisponiveisAbertas(null, PublicoPrioritario.GERAL, List.of(), HOJE,
                PageRequest.of(0, 20));
        verify(categoriaRepository, org.mockito.Mockito.times(2)).findAllByOrderByNomeAsc();
        verify(sinonimos, org.mockito.Mockito.times(2)).termos(anyString(), any());
    }

    static Stream<Arguments> textosForaDoTamanho() {
        return Stream.of(
                Arguments.of("1 caractere", "a", MENSAGEM_TEXTO_CURTO),
                Arguments.of("1 caractere entre espaços", " a ", MENSAGEM_TEXTO_CURTO),
                Arguments.of("só espaços", "   ", MENSAGEM_TEXTO_CURTO),
                Arguments.of("vazio", "", MENSAGEM_TEXTO_CURTO),
                Arguments.of("81 caracteres", "w".repeat(81), MENSAGEM_TEXTO_LONGO),
                Arguments.of("81 caracteres entre espaços", " " + "w".repeat(81) + " ", MENSAGEM_TEXTO_LONGO),
                Arguments.of("4 000 caracteres", "abc, ".repeat(800), MENSAGEM_TEXTO_LONGO));
    }

    @ParameterizedTest(name = "RS-16: texto com {0} não é separado nem consultado")
    @MethodSource("textosForaDoTamanho")
    @DisplayName("RS-16: texto fora de 2 a 80 não é separado nem consultado")
    void buscar_deveRecusarTextoForaDoTamanho_semSepararNemConsultar(String caso, String texto, String mensagem) {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.buscar(null, null, texto, PageRequest.of(0, 20)));

        assertCampoInvalido(erro, "texto", mensagem);
        verifyNoInteractions(oportunidadeRepository, categoriaRepository, sinonimos);
    }

    @Test
    @DisplayName("RS-16: só as cinco primeiras palavras do texto chegam à consulta")
    void buscar_deveLevarSoAsCincoPrimeirasPalavras() {
        List<TermoDaBusca> termos = buscarTexto("curso informática básica aulas computador Recife Manaus");

        assertThat(termos).extracting(TermoDaBusca::palavra).containsExactly("curso", "informática", "básica", "aulas", "computador");
    }

    @Test
    @DisplayName("RS-16: o apóstrofo tipográfico do texto chega ao dicionário e à consulta como o comum, a grafia gravada da cidade (RF-11 / CA-11, CO-3)")
    void buscar_deveTrocarOApostrofoTipograficoPeloComum_antesDoDicionario() {
        List<TermoDaBusca> termos = buscarTexto("Santa Bárbara d’Oeste");

        verify(sinonimos).termos(eq("Santa Bárbara d'Oeste"), anyList());
        assertThat(termos).extracting(TermoDaBusca::palavra).containsExactly("Santa", "Bárbara", "d'Oeste");
    }

    @Test
    @DisplayName("RS-16: palavra de ligação, palavra de intenção e sigla de UF acompanhada não chegam à consulta")
    void buscar_naoDeveLevarLigacaoIntencaoNemSiglaAcompanhada() {
        assertThat(buscarTexto("quero curso de costura Recife PE")).extracting(TermoDaBusca::palavra)
                .containsExactly("curso", "costura", "Recife");
    }

    static Stream<Arguments> textosDeUmaPalavraOuSoDeLigacao() {
        return Stream.of(
                Arguments.of("PE", List.of("PE")),
                Arguments.of("para", List.of("para")),
                Arguments.of("de para", List.of()),
                Arguments.of("quero uma", List.of()),
                Arguments.of("..", List.of()));
    }

    @ParameterizedTest(name = "\"{0}\" -> {1}")
    @MethodSource("textosDeUmaPalavraOuSoDeLigacao")
    @DisplayName("RF-15 / CA-17: a única palavra nunca é descartada, e texto só com ligação ou só com sinais busca sem filtro de texto")
    void buscar_deveManterAUnicaPalavraEBuscarSemFiltro_quandoSoLigacao(String texto, List<String> esperadas) {
        assertThat(buscarTexto(texto)).extracting(TermoDaBusca::palavra).containsExactlyElementsOf(esperadas);
    }

    @Test
    @DisplayName("RS-16: entrada do dicionário que aponta para categoria que não existe é ignorada, sem erro")
    void buscar_deveIgnorarEntradaDoDicionarioSemCategoria() {
        assertThat(buscarTexto("celular")).containsExactly(new TermoDaBusca("celular", Set.of(), Set.of(4L)));

        org.mockito.Mockito.clearInvocations(oportunidadeRepository);
        List<Categoria> renomeada = categoriasDaV2();
        renomeada.stream().filter(c -> c.getId().equals(4L)).forEach(c -> ReflectionTestUtils.setField(c, "nome", "Mundo digital"));
        when(categoriaRepository.findAllByOrderByNomeAsc()).thenReturn(renomeada);

        assertThatCode(() -> service.buscar(null, null, "celular", PageRequest.of(0, 20))).doesNotThrowAnyException();
        assertThat(termosDaConsulta()).containsExactly(new TermoDaBusca("celular", Set.of(), Set.of()));
    }

    // ---------- demonstracao (RS-56; RNF-08 / CA-4) ----------

    private static final String OUTRO_EMAIL_EM_EXAMPLE_COM = "outra.conta@example.com";

    /** Um e-mail da lista da carga; a lista vazia já é a falha do RS-56. */
    private static String umEmailDaDemonstracao() {
        assertThat(br.com.tsugira.config.DemoInicializador.EMAILS_DA_DEMONSTRACAO)
                .as("DemoInicializador.EMAILS_DA_DEMONSTRACAO").isNotEmpty();
        return br.com.tsugira.config.DemoInicializador.EMAILS_DA_DEMONSTRACAO.stream().sorted().findFirst().orElseThrow();
    }

    static Stream<Arguments> responsaveis() {
        return Stream.of(
                Arguments.of("responsável com e-mail da lista da carga", "LISTA", true),
                Arguments.of("responsável com outro e-mail", "pessoa7@exemplo.com", false),
                Arguments.of("responsável com outro endereço em example.com", OUTRO_EMAIL_EM_EXAMPLE_COM, false),
                Arguments.of("organização sem responsável (conta excluída)", null, false));
    }

    @ParameterizedTest(name = "{0}: {2}")
    @MethodSource("responsaveis")
    @DisplayName("RS-56: demonstracao é verdadeiro só quando o responsável da organização dona está na lista da carga")
    void demonstracao_deveSerVerdadeiroSoComResponsavelDaLista(String caso, String email, boolean esperado) {
        Organizacao dona = aprovada();
        if (email == null) {
            dona.setUsuario(null);
        } else {
            dona.getUsuario().setEmail("LISTA".equals(email) ? umEmailDaDemonstracao() : email);
        }
        Oportunidade oportunidade = oportunidade(ID_DA_OPORTUNIDADE, dona, TITULO);
        when(oportunidadeRepository.findByIdAndRemovidaFalseAndOrganizacaoStatus(ID_DA_OPORTUNIDADE, StatusOrganizacao.APROVADA))
                .thenReturn(Optional.of(oportunidade));
        when(oportunidadeRepository.buscarDisponiveisAbertas(any(), any(), anyList(), any(LocalDate.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(oportunidade)));

        assertThat(service.detalhar(ID_DA_OPORTUNIDADE).demonstracao()).isEqualTo(esperado);
        assertThat(service.buscar(null, null, null, PageRequest.of(0, 20)).getContent())
                .extracting(OportunidadeResponse::demonstracao).containsExactly(esperado);
        // sem consulta a mais: o responsável chega com a organização
        verifyNoInteractions(usuarioRepository);
    }

    // ---------- detalhe (UC-11) ----------

    @Test
    @DisplayName("RF-16 / CA-5, RS-14: o detalhe só existe para oportunidade disponível")
    void detalhar_deveLancarNaoEncontrado_quandoNaoDisponivel() {
        when(oportunidadeRepository.findByIdAndRemovidaFalseAndOrganizacaoStatus(ID_DA_OPORTUNIDADE, StatusOrganizacao.APROVADA))
                .thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class, () -> service.detalhar(ID_DA_OPORTUNIDADE));
    }

    @Test
    @DisplayName("RF-16 / CA-10, RS-48: o detalhe traz criadaEm e editadaEm da oportunidade")
    void detalhar_deveTrazerAsDatasDaOportunidade() {
        Oportunidade editada = daOrganizacao();
        ReflectionTestUtils.setField(editada, "editadaEm", LocalDateTime.of(2026, 12, 3, 15, 0));
        when(oportunidadeRepository.findByIdAndRemovidaFalseAndOrganizacaoStatus(ID_DA_OPORTUNIDADE, StatusOrganizacao.APROVADA))
                .thenReturn(Optional.of(editada));

        OportunidadeDetalheResponse detalhe = service.detalhar(ID_DA_OPORTUNIDADE);

        assertThat(detalhe.criadaEm()).isEqualTo(LocalDateTime.of(2026, 11, 20, 9, 0));
        assertThat(detalhe.editadaEm()).isEqualTo(LocalDateTime.of(2026, 12, 3, 15, 0));
        assertThat(detalhe.aberta()).isTrue();
    }

    // ---------- removerDaOrganizacao (UC-08, fatia 6) ----------

    @Test
    @DisplayName("RS-50, RF-27 / CA-11: removerDaOrganizacao grava cada oportunidade com saveAndFlush e um registro REMOVIDA com o perfil ORGANIZACAO")
    void removerDaOrganizacao_deveRemoverUmaAUmaERegistrar() {
        Organizacao dona = aprovada();
        Oportunidade primeira = oportunidade(50L, dona, TITULO);
        Oportunidade segunda = oportunidade(51L, dona, "Oficina de currículo para iniciantes");
        when(oportunidadeRepository.findByOrganizacaoIdAndRemovidaFalse(ID_DA_ORGANIZACAO)).thenReturn(List.of(primeira, segunda));

        service.removerDaOrganizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL);

        assertThat(campo(primeira, "removida")).isEqualTo(true);
        assertThat(campo(segunda, "removida")).isEqualTo(true);
        InOrder ordem = inOrder(oportunidadeRepository, decisaoOportunidadeRepository);
        ordem.verify(oportunidadeRepository).saveAndFlush(primeira);
        ordem.verify(decisaoOportunidadeRepository).save(any(DecisaoOportunidade.class));
        ordem.verify(oportunidadeRepository).saveAndFlush(segunda);
        ordem.verify(decisaoOportunidadeRepository).save(any(DecisaoOportunidade.class));
        ArgumentCaptor<DecisaoOportunidade> captor = ArgumentCaptor.forClass(DecisaoOportunidade.class);
        verify(decisaoOportunidadeRepository, org.mockito.Mockito.times(2)).save(captor.capture());
        List<DecisaoOportunidade> registros = captor.getAllValues();
        assertThat(registros).extracting(registro -> campo(registro, "oportunidade")).containsExactly(primeira, segunda);
        assertThat(registros).extracting(registro -> campo(registro, "titulo"))
                .containsExactly(TITULO, "Oficina de currículo para iniciantes");
        for (DecisaoOportunidade registro : registros) {
            assertThat(campo(registro, "acao")).isEqualTo(AcaoOportunidade.REMOVIDA);
            assertThat(campo(registro, "autorPerfil")).isEqualTo(Perfil.ORGANIZACAO);
            assertThat(campo(registro, "autorId")).isEqualTo(ID_DA_RESPONSAVEL);
            assertThat(campo(registro, "decididoEm")).isEqualTo(AGORA);
            assertThat(campo(registro, "motivo")).isNull();
        }
    }

    @Test
    @DisplayName("RS-50, RF-27 / CA-11: sem oportunidade não removida, removerDaOrganizacao não grava nada")
    void removerDaOrganizacao_naoDeveGravar_quandoNaoHaOportunidades() {
        when(oportunidadeRepository.findByOrganizacaoIdAndRemovidaFalse(ID_DA_ORGANIZACAO)).thenReturn(List.of());

        service.removerDaOrganizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL);

        verify(oportunidadeRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoOportunidadeRepository);
    }

    @Test
    @DisplayName("RS-23, RF-27 / CA-11: a falha de versão de uma oportunidade vira ConflitoException")
    void removerDaOrganizacao_deveLancarConflito_quandoAVersaoMudou() {
        Organizacao dona = aprovada();
        Oportunidade primeira = oportunidade(50L, dona, TITULO);
        Oportunidade alteradaNoMeio = oportunidade(51L, dona, "Oficina de currículo para iniciantes");
        when(oportunidadeRepository.findByOrganizacaoIdAndRemovidaFalse(ID_DA_ORGANIZACAO))
                .thenReturn(List.of(primeira, alteradaNoMeio));
        // lenient: a primeira oportunidade chama saveAndFlush com outro argumento antes desta
        lenient().doThrow(versaoMudou()).when(oportunidadeRepository).saveAndFlush(alteradaNoMeio);

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.removerDaOrganizacao(ID_DA_ORGANIZACAO, ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_VERSAO_MUDOU);
        // o registro da que perdeu não é gravado; a transação da exclusão desfaz o resto (UC-08)
        verify(decisaoOportunidadeRepository, org.mockito.Mockito.times(1)).save(any(DecisaoOportunidade.class));
    }

    // ---------- selo "CNPJ verificado" no detalhe (UC-11, fatia 6; RS-52) ----------

    private static final String CNPJ = "11222333000181";

    private static DecisaoOrganizacao ultimaDecisao(Organizacao organizacao, StatusOrganizacao tipo, String cnpjCopiado,
            LocalDateTime decididoEm, ConferenciaAprovacao... conferencias) {
        DecisaoOrganizacao decisao = new DecisaoOrganizacao();
        decisao.setOrganizacao(organizacao);
        decisao.setDecisao(tipo);
        decisao.setAutorId(ID_DO_ADMIN);
        decisao.setDecididoEm(decididoEm);
        decisao.setConferencias(new HashSet<>(List.of(conferencias)));
        ReflectionTestUtils.setField(decisao, "cnpj", cnpjCopiado);
        return decisao;
    }

    static Stream<Arguments> casosDoSelo() {
        LocalDateTime conferidaEm = LocalDateTime.of(2026, 11, 25, 16, 40);
        return Stream.of(
                Arguments.of("aprovada com a conferência e a mesma cópia", CNPJ, StatusOrganizacao.APROVADA, CNPJ, true,
                        conferidaEm, LocalDate.of(2026, 11, 25)),
                Arguments.of("aprovada sem a conferência do CNPJ", CNPJ, StatusOrganizacao.APROVADA, CNPJ, false, conferidaEm, null),
                Arguments.of("aprovada antes da V4, sem cópia", CNPJ, StatusOrganizacao.APROVADA, null, true, conferidaEm, null),
                Arguments.of("o CNPJ gravado mudou depois da conferência", "12ABC34501DE35", StatusOrganizacao.APROVADA, CNPJ, true,
                        conferidaEm, null));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("casosDoSelo")
    @DisplayName("RS-52: o selo exige a última decisão APROVADA, com a conferência do CNPJ e a cópia igual ao CNPJ gravado")
    void detalhar_deveCalcularOSeloPelaUltimaDecisao(String caso, String cnpjGravado, StatusOrganizacao tipo, String cnpjCopiado,
            boolean comConferencia, LocalDateTime decididoEm, LocalDate esperado) {
        Oportunidade oportunidade = daOrganizacao();
        Organizacao dona = (Organizacao) campo(oportunidade, "organizacao");
        ReflectionTestUtils.setField(dona, "cnpj", cnpjGravado);
        DecisaoOrganizacao ultima = comConferencia
                ? ultimaDecisao(dona, tipo, cnpjCopiado, decididoEm, ConferenciaAprovacao.CONTATO, ConferenciaAprovacao.CNPJ_CONFERIDO)
                : ultimaDecisao(dona, tipo, cnpjCopiado, decididoEm, ConferenciaAprovacao.CONTATO);
        when(oportunidadeRepository.findByIdAndRemovidaFalseAndOrganizacaoStatus(ID_DA_OPORTUNIDADE, StatusOrganizacao.APROVADA))
                .thenReturn(Optional.of(oportunidade));
        when(decisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(List.of(ID_DA_ORGANIZACAO))).thenReturn(List.of(ultima));

        OportunidadeDetalheResponse detalhe = service.detalhar(ID_DA_OPORTUNIDADE);

        assertThat(detalhe.cnpjConferidoEm()).isEqualTo(esperado);
    }

    @Test
    @DisplayName("RS-52: organização sem CNPJ não tem selo, e a última decisão nem é consultada")
    void detalhar_naoDeveConsultarDecisao_quandoOrganizacaoSemCnpj() {
        when(oportunidadeRepository.findByIdAndRemovidaFalseAndOrganizacaoStatus(ID_DA_OPORTUNIDADE, StatusOrganizacao.APROVADA))
                .thenReturn(Optional.of(daOrganizacao()));

        OportunidadeDetalheResponse detalhe = service.detalhar(ID_DA_OPORTUNIDADE);

        assertThat(detalhe.cnpjConferidoEm()).isNull();
        verifyNoInteractions(decisaoOrganizacaoRepository);
    }

    // ---------- calcularIndicadores (UC-12, fatia 6) ----------

    @Test
    @DisplayName("RF-26 / CA-1: calcularIndicadores completa com zero a categoria e o público que as consultas agrupadas não trazem, na ordem do nome e da enumeração")
    void calcularIndicadores_deveCompletarComZero_naOrdemDoNomeEDaEnumeracao() {
        Categoria digital = categoria();
        Categoria documentacao = new Categoria();
        ReflectionTestUtils.setField(documentacao, "id", 5L);
        ReflectionTestUtils.setField(documentacao, "nome", "Documentação e cidadania");
        Categoria emprego = new Categoria();
        ReflectionTestUtils.setField(emprego, "id", 6L);
        ReflectionTestUtils.setField(emprego, "nome", "Emprego e renda");
        when(categoriaRepository.findAllByOrderByNomeAsc()).thenReturn(List.of(documentacao, emprego, digital));
        // as consultas agrupadas só trazem quem tem oportunidade, em qualquer ordem (classes.md: [chave, total])
        when(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorCategoria(HOJE)).thenReturn(List.of(
                new Object[] {ID_DA_CATEGORIA, 3L}, new Object[] {5L, 1L}));
        when(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(HOJE)).thenReturn(List.of(
                new Object[] {PublicoPrioritario.GERAL, 1L}, new Object[] {PublicoPrioritario.MULHERES, 2L}));

        IndicadoresResponse indicadores = service.calcularIndicadores(false);

        assertThat(indicadores.porCategoria()).containsExactly(new ContagemResponse("Documentação e cidadania", 1),
                new ContagemResponse("Emprego e renda", 0), new ContagemResponse("Inclusão digital", 3));
        assertThat(indicadores.porPublicoPrioritario()).extracting(ContagemResponse::nome)
                .containsExactly(java.util.Arrays.stream(PublicoPrioritario.values()).map(Enum::name).toArray(String[]::new));
        for (ContagemResponse contagem : indicadores.porPublicoPrioritario()) {
            long esperado = contagem.nome().equals("MULHERES") ? 2 : contagem.nome().equals("GERAL") ? 1 : 0;
            assertThat(contagem.total()).as(contagem.nome()).isEqualTo(esperado);
        }
        // uma consulta de cada, nunca uma por categoria ou por público
        verify(oportunidadeRepository).contarDisponiveisAbertasAgrupadasPorCategoria(HOJE);
        verify(oportunidadeRepository).contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(HOJE);
    }

    @Test
    @DisplayName("RF-26 / CA-2: sem oportunidades, todas as categorias e os públicos vêm com zero")
    void calcularIndicadores_semOportunidades_deveTrazerTudoComZero() {
        when(categoriaRepository.findAllByOrderByNomeAsc()).thenReturn(List.of(categoria()));
        when(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorCategoria(HOJE)).thenReturn(List.of());
        when(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(HOJE)).thenReturn(List.of());

        IndicadoresResponse indicadores = service.calcularIndicadores(false);

        assertThat(indicadores.porCategoria()).containsExactly(new ContagemResponse("Inclusão digital", 0));
        assertThat(indicadores.porPublicoPrioritario()).hasSize(PublicoPrioritario.values().length)
                .allSatisfy(contagem -> assertThat(contagem.total()).isZero());
    }

    @ParameterizedTest(name = "demonstracao={0}")
    @ValueSource(booleans = {true, false})
    @DisplayName("RNF-08 / CA-4: calcularIndicadores copia para a resposta o valor de demonstração recebido")
    void calcularIndicadores_deveCopiarODemonstracaoRecebido(boolean demonstracao) {
        when(categoriaRepository.findAllByOrderByNomeAsc()).thenReturn(List.of(categoria()));
        when(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorCategoria(HOJE)).thenReturn(List.of());
        when(oportunidadeRepository.contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(HOJE)).thenReturn(List.of());

        IndicadoresResponse indicadores = service.calcularIndicadores(demonstracao);

        assertThat(indicadores.demonstracao()).isEqualTo(demonstracao);
        assertThat(indicadores.porCategoria()).containsExactly(new ContagemResponse("Inclusão digital", 0));
    }

    // ---------- cidade pela lista do IBGE (UC-15; UC-17, diagrama 2; RS-16, RS-48, RS-57) ----------

    /** A oportunidade da sessão para editar, com a modalidade, a cidade e o código dados (código nulo é o dado antigo). */
    private Oportunidade paraEditarCom(Modalidade modalidade, String cidade, Integer codigo, long aceitas) {
        Oportunidade existente = atualizarChegaAGravar();
        ReflectionTestUtils.setField(existente, "modalidade", modalidade);
        ReflectionTestUtils.setField(existente, "local", modalidade == Modalidade.ONLINE ? null : LOCAL);
        ReflectionTestUtils.setField(existente, "cidade", cidade);
        ReflectionTestUtils.setField(existente, "codigoIbge", codigo);
        lenient().when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.ACEITA))
                .thenReturn(aceitas);
        return existente;
    }

    /** Publica ou edita (sem inscrição aceita) até a gravação; devolve a oportunidade gravada. */
    private Oportunidade gravarPor(String operacao, OportunidadeRequest pedido) {
        if ("publicar".equals(operacao)) {
            criarChegaAGravar();
            service.criar(pedido, ID_DA_RESPONSAVEL);
        } else {
            atualizarChegaAGravar();
            service.atualizar(ID_DA_OPORTUNIDADE, pedido, ID_DA_RESPONSAVEL);
        }
        return oportunidadeGravada();
    }

    /** Publica ou edita (sem inscrição aceita) esperando o 400 do campo cidade; nada é gravado. */
    private CampoInvalidoException recusadaPor(String operacao, OportunidadeRequest pedido) {
        CampoInvalidoException erro;
        if ("publicar".equals(operacao)) {
            criarChegaAGravar();
            erro = assertThrows(CampoInvalidoException.class, () -> service.criar(pedido, ID_DA_RESPONSAVEL));
        } else {
            atualizarChegaAGravar();
            erro = assertThrows(CampoInvalidoException.class,
                    () -> service.atualizar(ID_DA_OPORTUNIDADE, pedido, ID_DA_RESPONSAVEL));
        }
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        return erro;
    }

    static Stream<Arguments> cidadesVaziasNasDuasOperacoes() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("publicar", "editar")) {
            for (String cidade : new String[] {null, "", "   ", "​"}) {
                casos.add(Arguments.of(operacao, cidade));
            }
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0} com a cidade [{1}]")
    @MethodSource("cidadesVaziasNasDuasOperacoes")
    @DisplayName("RS-16: na oportunidade ONLINE a cidade é opcional, e nas outras modalidades é obrigatória (ONLINE sem cidade grava cidade e código nulos, sem consultar a lista)")
    void criarEAtualizar_deveGravarCidadeNula_quandoOnlineSemCidade(String operacao, String cidade) {
        Oportunidade gravada = gravarPor(operacao, new Pedido().com("modalidade", "ONLINE").com("cidade", cidade).montar());

        assertThat(campo(gravada, "cidade")).isNull();
        assertThat(campo(gravada, "codigoIbge")).isNull();
        assertThat(campo(gravada, "uf")).isEqualTo(Uf.PE);
        assertThat(gravada.cidadeForaDaLista()).isFalse();
        verifyNoInteractions(municipioService);
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"publicar", "editar"})
    @DisplayName("RS-16: na oportunidade ONLINE a cidade é opcional, e nas outras modalidades é obrigatória (cidade informada na ONLINE é sempre conferida)")
    void criarEAtualizar_deveConferirACidade_quandoOnlineComCidade(String operacao) {
        Oportunidade gravada = gravarPor(operacao, new Pedido().com("modalidade", "ONLINE").com("cidade", "recife").montar());

        assertThat(campo(gravada, "cidade")).isEqualTo("Recife");
        assertThat(campo(gravada, "codigoIbge")).isEqualTo(2611606);
    }

    static Stream<Arguments> onlineComCidadeForaDaLista() {
        return Stream.of(Arguments.of("publicar", "Xyzópolis"), Arguments.of("editar", "Xyzópolis"),
                Arguments.of("publicar", "Recife 2"), Arguments.of("editar", "Recife 2"));
    }

    @ParameterizedTest(name = "{0} \"{1}\"")
    @MethodSource("onlineComCidadeForaDaLista")
    @DisplayName("RS-16: na oportunidade ONLINE a cidade é opcional, e nas outras modalidades é obrigatória (ONLINE com cidade fora da lista responde 400 no campo cidade)")
    void criarEAtualizar_deveRecusar_quandoOnlineComCidadeForaDaLista(String operacao, String cidade) {
        CampoInvalidoException erro = recusadaPor(operacao,
                new Pedido().com("modalidade", "ONLINE").com("cidade", cidade).montar());

        assertCampoInvalido(erro, "cidade", MENSAGEM_CIDADE_FORA_DA_LISTA);
    }

    static Stream<Arguments> presencialOuHibridaSemCidade() {
        Stream.Builder<Arguments> casos = Stream.builder();
        for (String operacao : List.of("publicar", "editar")) {
            for (String modalidade : List.of("PRESENCIAL", "HIBRIDA")) {
                for (String cidade : new String[] {null, "", "​"}) {
                    casos.add(Arguments.of(operacao, modalidade, cidade));
                }
            }
        }
        return casos.build();
    }

    @ParameterizedTest(name = "{0} {1} com a cidade [{2}]")
    @MethodSource("presencialOuHibridaSemCidade")
    @DisplayName("RS-16: na oportunidade ONLINE a cidade é opcional, e nas outras modalidades é obrigatória (PRESENCIAL e HIBRIDA sem cidade respondem 400 com \"Informe a cidade.\")")
    void criarEAtualizar_deveExigirCidade_quandoPresencialOuHibrida(String operacao, String modalidade, String cidade) {
        CampoInvalidoException erro = recusadaPor(operacao,
                new Pedido().com("modalidade", modalidade).com("cidade", cidade).montar());

        assertCampoInvalido(erro, "cidade", MENSAGEM_SEM_CIDADE);
        verifyNoInteractions(municipioService);
    }

    @ParameterizedTest(name = "\"{0}\" com {1} grava \"{2}\"")
    @CsvSource(delimiter = '|', value = {
            "recife|PE|Recife|2611606",
            "'  RÉCIFE '|PE|Recife|2611606",
            "embu guacu|SP|Embu-Guaçu|3515103",
            "Bonito|MS|Bonito|5002209",
            "Bonito|PE|Bonito|2602308",
            "Bom Jesus|PI|Bom Jesus|2201903"})
    @DisplayName("RF-11 / CA-18, RS-57: ao publicar, a cidade é resolvida na lista da UF enviada e gravada com o nome e o código da lista")
    void criar_deveResolverACidadeEGravarNomeECodigoDaLista(String enviada, String uf, String nomeDaLista, int codigo) {
        Oportunidade gravada = gravarPor("publicar", new Pedido().com("cidade", enviada).com("uf", uf).montar());

        assertThat(campo(gravada, "cidade")).isEqualTo(nomeDaLista);
        assertThat(campo(gravada, "codigoIbge")).isEqualTo(codigo);
        assertThat(campo(gravada, "uf")).isEqualTo(Uf.valueOf(uf));
        verify(municipioService).resolver(Uf.valueOf(uf), enviada.strip());
    }

    @Test
    @DisplayName("RF-11 / CA-18, RS-16: a cidade é a última conferência antes da gravação: o título repetido responde antes dela")
    void criar_deveConferirACidadeDepoisDoTituloRepetido() {
        sessaoDaOrganizacao(aprovada());
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria()));
        when(oportunidadeRepository.findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(ID_DA_ORGANIZACAO, CHAVE_DO_TITULO))
                .thenReturn(Optional.of(oportunidade(77L, aprovada(), TITULO)));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.criar(pedidoCom("cidade", "Xyzópolis"), ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_TITULO_REPETIDO);
        verifyNoInteractions(municipioService);
    }

    @Test
    @DisplayName("RF-13 / CA-8, RS-48 (IB-1): na edição, o 409 das vagas vem antes da conferência da cidade")
    void atualizar_deveConferirACidadeDepoisDasVagas() {
        paraEditarCom(Modalidade.PRESENCIAL, "Recife", 2611606, 3L);

        ConflitoException erro = assertThrows(ConflitoException.class, () -> service.atualizar(ID_DA_OPORTUNIDADE,
                new Pedido().com("vagas", 2).com("cidade", "Xyzópolis").montar(), ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_VAGAS);
        verifyNoInteractions(municipioService);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Recife 2", "recife 2", " RECIFE  2 "})
    @DisplayName("RS-16: dado antigo sem mudança é aceito e continua sinalizado")
    void atualizar_deveAceitarDadoAntigoSemMudanca(String enviada) {
        paraEditarCom(Modalidade.PRESENCIAL, "Recife 2", null, 0L);
        String outraDescricao = "Oficina gratuita para montar o primeiro currículo, com computador.";

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("cidade", enviada).com("descricao", outraDescricao).montar(),
                ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "descricao")).isEqualTo(outraDescricao);
        assertThat(campo(gravada, "cidade")).isEqualTo("Recife 2");
        assertThat(campo(gravada, "uf")).isEqualTo(Uf.PE);
        assertThat(campo(gravada, "codigoIbge")).isNull();
        assertThat(gravada.cidadeForaDaLista()).isTrue();
        verify(municipioService, never()).resolver(any(), any());
    }

    @ParameterizedTest(name = "\"{0}\" ({1}) com \"{2}\" ({3}) grava \"{4}\"")
    @CsvSource(delimiter = '|', value = {
            "Recife 2|PE|Recife|PE|Recife|2611606",
            "Recif|PE|Recife|PE|Recife|2611606",
            "São  Paulo|SP|São  Paulo|SP|São Paulo|3550308"})
    @DisplayName("RS-16: dado antigo é corrigido quando a cidade enviada resolve, e recusado quando muda e não resolve (correção)")
    void atualizar_deveCorrigirDadoAntigo_quandoACidadeEnviadaResolve(String gravadaAntes, Uf ufGravada, String enviada,
            String ufEnviada, String nomeDaLista, int codigo) {
        Oportunidade existente = paraEditarCom(Modalidade.PRESENCIAL, gravadaAntes, null, 0L);
        ReflectionTestUtils.setField(existente, "uf", ufGravada);

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("cidade", enviada).com("uf", ufEnviada).montar(),
                ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "cidade")).isEqualTo(nomeDaLista);
        assertThat(campo(gravada, "codigoIbge")).isEqualTo(codigo);
        assertThat(gravada.cidadeForaDaLista()).isFalse();
    }

    @ParameterizedTest(name = "\"{0}\" (código {1}) com \"{2}\" ({3})")
    @CsvSource(delimiter = '|', nullValues = "nulo", value = {
            "Recife 2|nulo|Olinda 2|PE",
            "Recife 2|nulo|Recife 2|PB",
            "Recif|nulo|Recif|SP",
            "Recif|nulo|Ceilândia|PE",
            "Recife|2611606|Recife 2|PE",
            "Recife|2611606|Olinda 2|PE",
            "Recife|2611606|Ceilândia|PE"})
    @DisplayName("RS-16: dado antigo é corrigido quando a cidade enviada resolve, e recusado quando muda e não resolve (recusa); o atalho não vale para registro com código")
    void atualizar_deveRecusar_quandoACidadeMudaENaoResolve(String gravadaAntes, Integer codigo, String enviada,
            String ufEnviada) {
        Oportunidade existente = paraEditarCom(Modalidade.PRESENCIAL, gravadaAntes, codigo, 0L);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, () -> service.atualizar(ID_DA_OPORTUNIDADE,
                new Pedido().com("cidade", enviada).com("uf", ufEnviada).montar(), ID_DA_RESPONSAVEL));

        assertCampoInvalido(erro, "cidade", MENSAGEM_CIDADE_FORA_DA_LISTA);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        assertThat(campo(existente, "cidade")).isEqualTo(gravadaAntes);
        assertThat(campo(existente, "uf")).isEqualTo(Uf.PE);
        assertThat(campo(existente, "codigoIbge")).isEqualTo(codigo);
        assertThat(campo(existente, "editadaEm")).isNull();
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"recife", "RECIFE", " Recife "})
    @DisplayName("RS-48: com inscrição aceita, a mesma cidade em outra grafia não é alteração, e outra cidade responde 409 (mesma cidade)")
    void atualizar_deveGravar_quandoHaAceitaEAMesmaCidadeEmOutraGrafia(String enviada) {
        paraEditarCom(Modalidade.PRESENCIAL, "Recife", 2611606, 1L);

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("cidade", enviada).com("vagas", 40).montar(), ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "vagas")).isEqualTo(40);
        assertThat(campo(gravada, "cidade")).isEqualTo("Recife");
        assertThat(campo(gravada, "uf")).isEqualTo(Uf.PE);
        assertThat(campo(gravada, "codigoIbge")).isEqualTo(2611606);
        // a trava consulta a lista no máximo uma vez, por buscar, e nunca responde 400 (IB-1)
        verify(municipioService, times(1)).buscar(Uf.PE, enviada.strip());
        verify(municipioService, never()).resolver(any(), any());
    }

    @ParameterizedTest(name = "\"{0}\" com {1}")
    @CsvSource(delimiter = '|', nullValues = "nulo", value = {
            "Olinda|PE", "Recife|PB", "Xyzópolis|PE", "Recife 2|PE", "''|PE", "nulo|PE"})
    @DisplayName("RS-48: com inscrição aceita, a mesma cidade em outra grafia não é alteração, e outra cidade responde 409 (outra cidade, sem 400)")
    void atualizar_deveLancarConflito_quandoHaAceitaEOutraCidade(String enviada, String uf) {
        Oportunidade existente = paraEditarCom(Modalidade.PRESENCIAL, "Recife", 2611606, 1L);

        ConflitoException erro = assertThrows(ConflitoException.class, () -> service.atualizar(ID_DA_OPORTUNIDADE,
                new Pedido().com("cidade", enviada).com("uf", uf).com("vagas", 40).montar(), ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_TRAVA);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        verify(municipioService, never()).resolver(any(), any());
        assertThat(campo(existente, "cidade")).isEqualTo("Recife");
        assertThat(campo(existente, "codigoIbge")).isEqualTo(2611606);
        assertThat(campo(existente, "vagas")).isEqualTo(30);
        assertThat(campo(existente, "editadaEm")).isNull();
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Recife 2", "recife 2"})
    @DisplayName("RS-48: oportunidade antiga com inscrição aceita salva sem mudar a cidade e continua sinalizada")
    void atualizar_deveGravarSemMudarACidade_quandoAntigaComAceita(String enviada) {
        paraEditarCom(Modalidade.PRESENCIAL, "Recife 2", null, 1L);

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("cidade", enviada).com("vagas", 40).montar(), ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "vagas")).isEqualTo(40);
        assertThat(campo(gravada, "cidade")).isEqualTo("Recife 2");
        assertThat(campo(gravada, "codigoIbge")).isNull();
        assertThat(gravada.cidadeForaDaLista()).isTrue();
        // na oportunidade antiga, a trava decide pela chave, sem ler a lista
        verifyNoInteractions(municipioService);
    }

    @Test
    @DisplayName("RS-48: oportunidade antiga com inscrição aceita salva sem mudar a cidade e continua sinalizada (a correção é alteração e responde 409)")
    void atualizar_deveLancarConflito_quandoAntigaComAceitaECorrecaoDaCidade() {
        Oportunidade existente = paraEditarCom(Modalidade.PRESENCIAL, "Recife 2", null, 1L);

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("cidade", "Recife"), ID_DA_RESPONSAVEL));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_TRAVA);
        verify(oportunidadeRepository, never()).saveAndFlush(any());
        assertThat(campo(existente, "cidade")).isEqualTo("Recife 2");
        assertThat(campo(existente, "codigoIbge")).isNull();
    }

    @Test
    @DisplayName("RS-48: inscrição pendente ou recusada não trava a correção da cidade antiga")
    void atualizar_deveCorrigirACidadeAntiga_quandoSoHaPendentesERecusadas() {
        paraEditarCom(Modalidade.PRESENCIAL, "Recife 2", null, 0L);
        lenient().when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.PENDENTE)).thenReturn(4L);
        lenient().when(inscricaoRepository.countByOportunidadeIdAndStatus(ID_DA_OPORTUNIDADE, StatusInscricao.RECUSADA)).thenReturn(2L);

        service.atualizar(ID_DA_OPORTUNIDADE, pedidoCom("cidade", "Recife"), ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "cidade")).isEqualTo("Recife");
        assertThat(campo(gravada, "codigoIbge")).isEqualTo(2611606);
        assertThat(gravada.cidadeForaDaLista()).isFalse();
    }

    @Test
    @DisplayName("RF-13 / CA-12, RS-48: com inscrição aceita, a ONLINE sem cidade continua sem cidade, e cidade preenchida é alteração")
    void atualizar_deveTravarACidade_quandoOnlineSemCidadeComAceita() {
        Oportunidade existente = paraEditarCom(Modalidade.ONLINE, null, null, 1L);

        assertThrows(ConflitoException.class, () -> service.atualizar(ID_DA_OPORTUNIDADE,
                new Pedido().com("modalidade", "ONLINE").com("cidade", "Recife").montar(), ID_DA_RESPONSAVEL));
        assertThat(campo(existente, "cidade")).isNull();

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("modalidade", "ONLINE").com("cidade", "").com("vagas", 40).montar(),
                ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "vagas")).isEqualTo(40);
        assertThat(campo(gravada, "cidade")).isNull();
        assertThat(campo(gravada, "codigoIbge")).isNull();
    }

    @Test
    @DisplayName("RF-13 / CA-12, RS-16: sem inscrição aceita, a ONLINE que apaga a cidade fica sem cidade e sem código, com a UF; PRESENCIAL sem cidade responde 400")
    void atualizar_deveApagarACidade_quandoOnlineSemAceita() {
        paraEditarCom(Modalidade.ONLINE, "Recife", 2611606, 0L);

        service.atualizar(ID_DA_OPORTUNIDADE, new Pedido().com("modalidade", "ONLINE").com("cidade", "").montar(), ID_DA_RESPONSAVEL);

        Oportunidade gravada = oportunidadeGravada();
        assertThat(campo(gravada, "cidade")).isNull();
        assertThat(campo(gravada, "codigoIbge")).isNull();
        assertThat(campo(gravada, "uf")).isEqualTo(Uf.PE);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, () -> service.atualizar(ID_DA_OPORTUNIDADE,
                new Pedido().com("modalidade", "PRESENCIAL").com("cidade", null).montar(), ID_DA_RESPONSAVEL));
        assertCampoInvalido(erro, "cidade", MENSAGEM_SEM_CIDADE);
    }
}
