package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.dto.CategoriaRequest;
import br.com.tsugira.dto.CategoriaResponse;
import br.com.tsugira.dto.RemocaoCategoriaRequest;
import br.com.tsugira.dto.RenomeacaoCategoriaRequest;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.AcaoCategoria;
import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.DecisaoCategoria;
import br.com.tsugira.repository.CategoriaRepository;
import br.com.tsugira.repository.DecisaoCategoriaRepository;
import br.com.tsugira.repository.OportunidadeRepository;

/** Regras de negócio do CategoriaService, sem banco (UC-09, UC-28, UC-29, UC-30; RS-16, RS-49). */
@ExtendWith(MockitoExtension.class)
class CategoriaServiceTest {

    // RF-09 / CA-10: relógio fixo em 2026-12-01 10:30 (fuso de Brasília)
    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 30);
    private static final Long ID_DO_ADMIN = 1L;
    private static final Long ID_DA_CATEGORIA = 40L;
    private static final String MOTIVO = "Nome mais claro para quem procura.";
    private static final String MENSAGEM_SEM_NOME = "Informe o nome da categoria.";
    private static final String MENSAGEM_TAMANHO_NOME = "O nome deve ter de 3 a 60 caracteres.";
    private static final String MENSAGEM_SEM_LETRA = "Escreva o nome com pelo menos uma letra.";
    private static final String MENSAGEM_TAMANHO_MOTIVO = "O motivo deve ter de 10 a 500 caracteres.";
    /** Na corrida, a recusa do banco não diz qual categoria tem o nome (RF-09 / CA-16). */
    private static final String MENSAGEM_CORRIDA = "Já existe uma categoria com este nome.";
    /** Pela consulta, o 409 traz o nome gravado da categoria que já existe (RF-09 / CA-2, CA-19). */
    private static final String MENSAGEM_INCLUSAO_JA_EXISTE = "Já existe a categoria \"Inclusão digital\".";
    private static final String MENSAGEM_EM_USO = "Esta categoria tem ou já teve oportunidades vinculadas e não pode ser removida. "
            + "Se o nome não serve mais, edite a categoria.";

    @Mock
    private CategoriaRepository categoriaRepository;

    @Mock
    private DecisaoCategoriaRepository decisaoCategoriaRepository;

    @Mock
    private OportunidadeRepository oportunidadeRepository;

    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(AGORA);

    @InjectMocks
    private CategoriaService service;

    // ---------- montagem dos dados (fictícios) ----------

    /** O id vem do banco, por isso entra por reflexão; a chave não importa a quem só lê o nome (classes.md). */
    private static Categoria categoria(Long id, String nome) {
        Categoria categoria = new Categoria();
        ReflectionTestUtils.setField(categoria, "id", id);
        ReflectionTestUtils.setField(categoria, "nome", nome);
        return categoria;
    }

    private static Object campo(Object objeto, String nome) {
        return ReflectionTestUtils.getField(objeto, nome);
    }

    /** O saveAndFlush simulado devolve a categoria com o id que o banco daria. */
    private void gravacaoDaCategoriaDevolveId(Long id) {
        when(categoriaRepository.saveAndFlush(any(Categoria.class))).thenAnswer(chamada -> {
            Categoria gravada = chamada.getArgument(0);
            ReflectionTestUtils.setField(gravada, "id", id);
            return gravada;
        });
    }

    private DecisaoCategoria registroGravado() {
        ArgumentCaptor<DecisaoCategoria> registro = ArgumentCaptor.forClass(DecisaoCategoria.class);
        verify(decisaoCategoriaRepository).save(registro.capture());
        return registro.getValue();
    }

    private Categoria categoriaGravada() {
        ArgumentCaptor<Categoria> gravada = ArgumentCaptor.forClass(Categoria.class);
        verify(categoriaRepository).saveAndFlush(gravada.capture());
        return gravada.getValue();
    }

    private static void assertCampoInvalido(CampoInvalidoException erro, String campo, String mensagem) {
        assertThat(erro.getCampo()).isEqualTo(campo);
        assertThat(erro.getMessage()).isEqualTo(mensagem);
    }

    // ---------- listar (UC-09) ----------

    @Test
    @DisplayName("RF-09 / CA-4, RS-22: listar devolve as categorias na ordem alfabética da consulta, só com id e nome")
    void listar_deveDevolverIdENome_naOrdemDaConsulta() {
        when(categoriaRepository.findAllByOrderByNomeAsc()).thenReturn(List.of(
                categoria(3L, "Empreendedorismo"), categoria(2L, "Inclusão digital"), categoria(1L, "Orientação jurídica")));

        List<CategoriaResponse> lista = service.listar();

        assertThat(lista).extracting(CategoriaResponse::id).containsExactly(3L, 2L, 1L);
        assertThat(lista).extracting(CategoriaResponse::nome)
                .containsExactly("Empreendedorismo", "Inclusão digital", "Orientação jurídica");
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    // ---------- criar (UC-28) ----------

    @Test
    @DisplayName("RF-09 / CA-1, CA-14, CA-19, RS-16: criar grava o nome normalizado e a chave dele, e devolve o nome")
    void criar_deveGravarNomeNormalizado() {
        when(categoriaRepository.findByChave("educacaofinanceira")).thenReturn(Optional.empty());
        gravacaoDaCategoriaDevolveId(ID_DA_CATEGORIA);

        CategoriaResponse resposta = service.criar(new CategoriaRequest("  Educação   financeira "), ID_DO_ADMIN);

        assertThat(resposta.id()).isEqualTo(ID_DA_CATEGORIA);
        assertThat(resposta.nome()).isEqualTo("Educação financeira");
        Categoria gravada = categoriaGravada();
        assertThat(campo(gravada, "nome")).isEqualTo("Educação financeira");
        // RF-09 / CA-19: a chave vai junto do nome, para o índice único uk_categoria_chave
        assertThat(campo(gravada, "chave")).isEqualTo("educacaofinanceira");
    }

    @Test
    @DisplayName("RS-49: criar registra a ação CRIADA, com autor, data e nome novo")
    void criar_deveRegistrarAcaoCriada() {
        when(categoriaRepository.findByChave("educacaofinanceira")).thenReturn(Optional.empty());
        gravacaoDaCategoriaDevolveId(ID_DA_CATEGORIA);

        service.criar(new CategoriaRequest("Educação financeira"), ID_DO_ADMIN);

        DecisaoCategoria registro = registroGravado();
        assertThat(campo(registro, "acao")).isEqualTo(AcaoCategoria.CRIADA);
        assertThat(campo(registro, "categoriaId")).isEqualTo(ID_DA_CATEGORIA);
        assertThat(campo(registro, "autorId")).isEqualTo(ID_DO_ADMIN);
        assertThat(campo(registro, "decididoEm")).isEqualTo(AGORA);
        assertThat(campo(registro, "nomeNovo")).isEqualTo("Educação financeira");
        assertThat(campo(registro, "nomeAnterior")).isNull();
        assertThat(campo(registro, "motivo")).isNull();
    }

    @Test
    @DisplayName("RF-09 / CA-2: criar com nome que já existe lança conflito e nada é gravado")
    void criar_deveLancarConflito_quandoNomeJaExiste() {
        when(categoriaRepository.findByChave("inclusaodigital")).thenReturn(Optional.of(categoria(2L, "Inclusão digital")));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.criar(new CategoriaRequest("inclusão digital"), ID_DO_ADMIN));

        // o nome na mensagem é o gravado, não o do pedido
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_INCLUSAO_JA_EXISTE);
        verify(categoriaRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    static Stream<Arguments> nomesInvalidosDepoisDeNormalizar() {
        return Stream.of(
                Arguments.of("vazio", "", MENSAGEM_SEM_NOME),
                Arguments.of("só espaços", "   ", MENSAGEM_SEM_NOME),
                Arguments.of("só U+200B", "​​​", MENSAGEM_SEM_NOME),
                Arguments.of("três U+3164", "ㅤㅤㅤ", MENSAGEM_SEM_NOME),
                Arguments.of("2 caracteres", "Ab", MENSAGEM_TAMANHO_NOME),
                Arguments.of("2 caracteres com espaços nas pontas", " Ab ", MENSAGEM_TAMANHO_NOME),
                Arguments.of("2 letras com U+200B no meio", "A​b", MENSAGEM_TAMANHO_NOME),
                Arguments.of("61 caracteres", "Q".repeat(61), MENSAGEM_TAMANHO_NOME),
                Arguments.of("só números", "123", MENSAGEM_SEM_LETRA),
                Arguments.of("só traços", "---", MENSAGEM_SEM_LETRA));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesInvalidosDepoisDeNormalizar")
    @DisplayName("RF-09 / CA-3, CA-15, RS-16: criar com nome vazio, fora de 3 a 60 ou sem letra depois de normalizado lança erro no campo nome, sem chamar repositório")
    void criar_deveRecusarNome_quandoInvalidoDepoisDeNormalizar(String caso, String nome, String mensagem) {
        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.criar(new CategoriaRequest(nome), ID_DO_ADMIN));

        assertCampoInvalido(erro, "nome", mensagem);
        verifyNoInteractions(categoriaRepository, decisaoCategoriaRepository, oportunidadeRepository);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Ana", "Ção", "Дом", "Oficina 2026",
            "Qualificação profissional para trabalho com tecnologia e art"})
    @DisplayName("RF-09 / CA-15, RS-16: criar aceita nome de 3 a 60 caracteres com pelo menos uma letra, de qualquer alfabeto")
    void criar_deveAceitarNome_nosLimites(String nome) {
        // sem stub, findByChave devolve Optional.empty(): a chave está livre
        gravacaoDaCategoriaDevolveId(ID_DA_CATEGORIA);

        CategoriaResponse resposta = service.criar(new CategoriaRequest(nome), ID_DO_ADMIN);

        assertThat(resposta.nome()).isEqualTo(nome);
        assertThat(campo(registroGravado(), "nomeNovo")).isEqualTo(nome);
    }

    @Test
    @DisplayName("RS-23, RS-16: a corrida pelo nome da categoria vira conflito, não erro interno (criar)")
    void criar_deveLancarConflito_quandoChaveUnicaRecusa() {
        when(categoriaRepository.findByChave("educacaofinanceira")).thenReturn(Optional.empty());
        when(categoriaRepository.saveAndFlush(any(Categoria.class)))
                .thenThrow(new DataIntegrityViolationException("Duplicate entry for key 'uk_categoria_chave'"));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.criar(new CategoriaRequest("Educação financeira"), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_CORRIDA);
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @Test
    @DisplayName("RF-09 / CA-12, RS-49: criar não trata a falha do registro, para a transação ser desfeita")
    void criar_devePropagarFalha_quandoRegistroNaoEGravado() {
        when(categoriaRepository.findByChave("educacaofinanceira")).thenReturn(Optional.empty());
        gravacaoDaCategoriaDevolveId(ID_DA_CATEGORIA);
        doThrow(new DataAccessResourceFailureException("falha simulada no histórico"))
                .when(decisaoCategoriaRepository).save(any(DecisaoCategoria.class));

        assertThrows(DataAccessResourceFailureException.class,
                () -> service.criar(new CategoriaRequest("Educação financeira"), ID_DO_ADMIN));
    }

    // ---------- atualizar (UC-29) ----------

    @Test
    @DisplayName("RF-09 / CA-9, CA-17: renomear categoria que não existe lança não encontrado e nada é gravado")
    void atualizar_deveLancarNaoEncontrado_quandoCategoriaNaoExiste() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class, () -> service.atualizar(ID_DA_CATEGORIA,
                new RenomeacaoCategoriaRequest("Trabalho e renda", MOTIVO), ID_DO_ADMIN));

        verify(categoriaRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @Test
    @DisplayName("RF-09 / CA-5, CA-14, CA-19: renomear grava o nome normalizado e a chave dele, e devolve id e nome")
    void atualizar_deveGravarNomeNormalizado() {
        Categoria emprego = categoria(ID_DA_CATEGORIA, "Emprego e renda");
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(emprego));
        when(categoriaRepository.findByChave("trabalhoerenda")).thenReturn(Optional.empty());
        when(categoriaRepository.saveAndFlush(any(Categoria.class))).thenAnswer(chamada -> chamada.getArgument(0));

        CategoriaResponse resposta = service.atualizar(ID_DA_CATEGORIA,
                new RenomeacaoCategoriaRequest(" Trabalho   e renda​", MOTIVO), ID_DO_ADMIN);

        assertThat(resposta.id()).isEqualTo(ID_DA_CATEGORIA);
        assertThat(resposta.nome()).isEqualTo("Trabalho e renda");
        Categoria gravada = categoriaGravada();
        assertThat(campo(gravada, "nome")).isEqualTo("Trabalho e renda");
        assertThat(campo(gravada, "chave")).isEqualTo("trabalhoerenda");
    }

    @Test
    @DisplayName("RS-49: renomear registra a ação RENOMEADA, com autor, data, nome anterior, nome novo e motivo")
    void atualizar_deveRegistrarAcaoRenomeada() {
        Categoria emprego = categoria(ID_DA_CATEGORIA, "Emprego e renda");
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(emprego));
        when(categoriaRepository.findByChave("trabalhoerenda")).thenReturn(Optional.empty());
        when(categoriaRepository.saveAndFlush(any(Categoria.class))).thenAnswer(chamada -> chamada.getArgument(0));
        // o motivo é gravado como veio, sem aparar (RF-09 / CA-11)
        String motivoComEspacos = "  " + MOTIVO + "  ";

        service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest("Trabalho e renda", motivoComEspacos), ID_DO_ADMIN);

        DecisaoCategoria registro = registroGravado();
        assertThat(campo(registro, "acao")).isEqualTo(AcaoCategoria.RENOMEADA);
        assertThat(campo(registro, "categoriaId")).isEqualTo(ID_DA_CATEGORIA);
        // o nome anterior vem da categoria lida do repositório, nunca do pedido
        assertThat(campo(registro, "nomeAnterior")).isEqualTo("Emprego e renda");
        assertThat(campo(registro, "nomeNovo")).isEqualTo("Trabalho e renda");
        assertThat(campo(registro, "motivo")).isEqualTo(motivoComEspacos);
        assertThat(campo(registro, "autorId")).isEqualTo(ID_DO_ADMIN);
        assertThat(campo(registro, "decididoEm")).isEqualTo(AGORA);
    }

    @Test
    @DisplayName("RS-49: renomear mudando só maiúsculas registra; o nome idêntico não grava nem registra")
    void atualizar_deveRegistrarSoMaiusculas_eIgnorarNomeIdentico() {
        Categoria minuscula = categoria(ID_DA_CATEGORIA, "inclusão digital");
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(minuscula));
        // RF-09 / CA-18: a chave é a da própria categoria (o mesmo id), e não a de outra
        when(categoriaRepository.findByChave("inclusaodigital")).thenReturn(Optional.of(minuscula));
        when(categoriaRepository.saveAndFlush(any(Categoria.class))).thenAnswer(chamada -> chamada.getArgument(0));

        CategoriaResponse resposta = service.atualizar(ID_DA_CATEGORIA,
                new RenomeacaoCategoriaRequest("Inclusão digital", "Corrige a letra maiúscula."), ID_DO_ADMIN);

        assertThat(resposta.nome()).isEqualTo("Inclusão digital");
        DecisaoCategoria registro = registroGravado();
        assertThat(campo(registro, "acao")).isEqualTo(AcaoCategoria.RENOMEADA);
        assertThat(campo(registro, "nomeAnterior")).isEqualTo("inclusão digital");
        assertThat(campo(registro, "nomeNovo")).isEqualTo("Inclusão digital");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Inclusão digital", " Inclusão  digital ", "Inclusão digital​"})
    @DisplayName("RF-09 / CA-18, RS-49: renomear para o nome normalizado idêntico devolve a categoria como está, sem gravar nem registrar")
    void atualizar_naoDeveGravar_quandoNomeNormalizadoIdentico(String nome) {
        Categoria inclusao = categoria(ID_DA_CATEGORIA, "Inclusão digital");
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(inclusao));

        CategoriaResponse resposta = service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest(nome, MOTIVO), ID_DO_ADMIN);

        assertThat(resposta.id()).isEqualTo(ID_DA_CATEGORIA);
        assertThat(resposta.nome()).isEqualTo("Inclusão digital");
        verify(categoriaRepository, never()).findByChave(anyString());
        verify(categoriaRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesInvalidosDepoisDeNormalizar")
    @DisplayName("RF-09 / CA-15, RS-16: renomear com nome vazio, fora de 3 a 60 ou sem letra depois de normalizado lança erro no campo nome e nada é gravado")
    void atualizar_deveRecusarNome_quandoInvalidoDepoisDeNormalizar(String caso, String nome, String mensagem) {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest(nome, MOTIVO), ID_DO_ADMIN));

        assertCampoInvalido(erro, "nome", mensagem);
        verify(categoriaRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Mudança", "123456789", "         "})
    @DisplayName("RF-09 / CA-11, RS-49: renomear com motivo de menos de 10 caracteres no valor bruto lança erro no campo motivo e nada é gravado")
    void atualizar_deveRecusarMotivo_quandoMenorQue10(String motivo) {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest("Trabalho e renda", motivo), ID_DO_ADMIN));

        assertCampoInvalido(erro, "motivo", MENSAGEM_TAMANHO_MOTIVO);
        verify(categoriaRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @Test
    @DisplayName("RF-09 / CA-11, RS-49: renomear conta o motivo sem aparar: 10 caracteres com espaços nas pontas são aceitos")
    void atualizar_deveAceitarMotivoDe10_contadoSemAparar() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));
        when(categoriaRepository.findByChave("trabalhoerenda")).thenReturn(Optional.empty());
        when(categoriaRepository.saveAndFlush(any(Categoria.class))).thenAnswer(chamada -> chamada.getArgument(0));

        service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest("Trabalho e renda", " Mudança  "), ID_DO_ADMIN);

        assertThat(campo(registroGravado(), "motivo")).isEqualTo(" Mudança  ");
    }

    @Test
    @DisplayName("RF-09 / CA-11, RS-16: com nome e motivo inválidos, o erro é o do nome")
    void atualizar_deveApontarNome_quandoNomeEMotivoInvalidos() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest("Ab", "Mudança"), ID_DO_ADMIN));

        assertCampoInvalido(erro, "nome", MENSAGEM_TAMANHO_NOME);
    }

    @Test
    @DisplayName("RF-09 / CA-18, RS-49: renomear para o nome idêntico com motivo curto lança erro no motivo, porque o motivo é conferido antes")
    void atualizar_deveRecusarMotivo_mesmoComNomeIdentico() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Inclusão digital")));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest("Inclusão digital", "Mudança"), ID_DO_ADMIN));

        assertCampoInvalido(erro, "motivo", MENSAGEM_TAMANHO_MOTIVO);
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @Test
    @DisplayName("RF-09 / CA-2, CA-14: renomear para o nome de outra categoria lança conflito e nada é gravado")
    void atualizar_deveLancarConflito_quandoOutraCategoriaTemONome() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));
        when(categoriaRepository.findByChave("inclusaodigital")).thenReturn(Optional.of(categoria(41L, "Inclusão digital")));

        ConflitoException erro = assertThrows(ConflitoException.class, () -> service.atualizar(ID_DA_CATEGORIA,
                new RenomeacaoCategoriaRequest("Inclusão​ digital ", MOTIVO), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_INCLUSAO_JA_EXISTE);
        verify(categoriaRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @Test
    @DisplayName("RS-23, RS-16: a corrida pelo nome da categoria vira conflito, não erro interno (renomear)")
    void atualizar_deveLancarConflito_quandoChaveUnicaRecusa() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));
        when(categoriaRepository.findByChave("educacaofinanceira")).thenReturn(Optional.empty());
        when(categoriaRepository.saveAndFlush(any(Categoria.class)))
                .thenThrow(new DataIntegrityViolationException("Duplicate entry for key 'uk_categoria_chave'"));

        ConflitoException erro = assertThrows(ConflitoException.class, () -> service.atualizar(ID_DA_CATEGORIA,
                new RenomeacaoCategoriaRequest("Educação financeira", MOTIVO), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_CORRIDA);
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @Test
    @DisplayName("RF-09 / CA-12, RS-49: renomear não trata a falha do registro, para a transação ser desfeita")
    void atualizar_devePropagarFalha_quandoRegistroNaoEGravado() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));
        when(categoriaRepository.findByChave("trabalhoerenda")).thenReturn(Optional.empty());
        when(categoriaRepository.saveAndFlush(any(Categoria.class))).thenAnswer(chamada -> chamada.getArgument(0));
        doThrow(new DataAccessResourceFailureException("falha simulada no histórico"))
                .when(decisaoCategoriaRepository).save(any(DecisaoCategoria.class));

        assertThrows(DataAccessResourceFailureException.class, () -> service.atualizar(ID_DA_CATEGORIA,
                new RenomeacaoCategoriaRequest("Trabalho e renda", MOTIVO), ID_DO_ADMIN));
    }

    // ---------- remover (UC-30) ----------

    @Test
    @DisplayName("RF-09 / CA-9, CA-17: remover categoria que não existe lança não encontrado e nada é apagado")
    void remover_deveLancarNaoEncontrado_quandoCategoriaNaoExiste() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.empty());

        assertThrows(NaoEncontradoException.class,
                () -> service.remover(ID_DA_CATEGORIA, new RemocaoCategoriaRequest(MOTIVO), ID_DO_ADMIN));

        verify(categoriaRepository, never()).delete(any());
        verifyNoInteractions(decisaoCategoriaRepository, oportunidadeRepository);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Mudança", "123456789", "         "})
    @DisplayName("RF-09 / CA-11, RS-49: remover com motivo de menos de 10 caracteres no valor bruto lança erro no campo motivo e nada é apagado")
    void remover_deveRecusarMotivo_quandoMenorQue10(String motivo) {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Educação financeira")));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.remover(ID_DA_CATEGORIA, new RemocaoCategoriaRequest(motivo), ID_DO_ADMIN));

        assertCampoInvalido(erro, "motivo", MENSAGEM_TAMANHO_MOTIVO);
        verify(categoriaRepository, never()).delete(any());
        verifyNoInteractions(decisaoCategoriaRepository, oportunidadeRepository);
    }

    @Test
    @DisplayName("RF-09 / CA-7: remover categoria com oportunidade vinculada, mesmo removida, lança conflito e nada é apagado")
    void remover_deveLancarConflito_quandoHaOportunidadeVinculada() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));
        when(oportunidadeRepository.existsByCategoriaId(ID_DA_CATEGORIA)).thenReturn(true);

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.remover(ID_DA_CATEGORIA, new RemocaoCategoriaRequest(MOTIVO), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_EM_USO);
        verify(categoriaRepository, never()).delete(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @Test
    @DisplayName("RF-09 / CA-6: remover categoria sem oportunidades apaga a categoria lida")
    void remover_deveApagarCategoria_quandoSemOportunidades() {
        Categoria educacao = categoria(ID_DA_CATEGORIA, "Educação financeira");
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(educacao));
        when(oportunidadeRepository.existsByCategoriaId(ID_DA_CATEGORIA)).thenReturn(false);

        service.remover(ID_DA_CATEGORIA, new RemocaoCategoriaRequest(MOTIVO), ID_DO_ADMIN);

        verify(categoriaRepository).delete(educacao);
    }

    @Test
    @DisplayName("RS-49: remover registra a ação REMOVIDA, com autor, data, nome anterior e motivo")
    void remover_deveRegistrarAcaoRemovida() {
        Categoria financas = categoria(ID_DA_CATEGORIA, "Finanças pessoais");
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(financas));
        when(oportunidadeRepository.existsByCategoriaId(ID_DA_CATEGORIA)).thenReturn(false);

        service.remover(ID_DA_CATEGORIA, new RemocaoCategoriaRequest("Tema já coberto por Empreendedorismo."), ID_DO_ADMIN);

        DecisaoCategoria registro = registroGravado();
        assertThat(campo(registro, "acao")).isEqualTo(AcaoCategoria.REMOVIDA);
        assertThat(campo(registro, "categoriaId")).isEqualTo(ID_DA_CATEGORIA);
        assertThat(campo(registro, "nomeAnterior")).isEqualTo("Finanças pessoais");
        assertThat(campo(registro, "nomeNovo")).isNull();
        assertThat(campo(registro, "motivo")).isEqualTo("Tema já coberto por Empreendedorismo.");
        assertThat(campo(registro, "autorId")).isEqualTo(ID_DO_ADMIN);
        assertThat(campo(registro, "decididoEm")).isEqualTo(AGORA);
    }

    @Test
    @DisplayName("RF-09 / CA-12, RS-49: remover não trata a falha do registro, para a transação ser desfeita")
    void remover_devePropagarFalha_quandoRegistroNaoEGravado() {
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(categoria(ID_DA_CATEGORIA, "Emprego e renda")));
        when(oportunidadeRepository.existsByCategoriaId(ID_DA_CATEGORIA)).thenReturn(false);
        doThrow(new DataAccessResourceFailureException("falha simulada no histórico"))
                .when(decisaoCategoriaRepository).save(any(DecisaoCategoria.class));

        assertThrows(DataAccessResourceFailureException.class,
                () -> service.remover(ID_DA_CATEGORIA, new RemocaoCategoriaRequest(MOTIVO), ID_DO_ADMIN));
    }

    // ---------- RS-49: recusa sem registro ----------

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"nome repetido ao criar", "nome repetido ao renomear", "categoria inexistente ao renomear",
            "categoria inexistente ao remover", "categoria em uso ao remover"})
    @DisplayName("RS-49: tentativa recusada não deixa registro")
    void tentativaRecusada_naoDeveDeixarRegistro(String caso) {
        Categoria emprego = categoria(ID_DA_CATEGORIA, "Emprego e renda");
        Executable operacao = switch (caso) {
            case "nome repetido ao criar" -> {
                when(categoriaRepository.findByChave("inclusaodigital")).thenReturn(Optional.of(categoria(2L, "Inclusão digital")));
                yield () -> service.criar(new CategoriaRequest("Inclusão digital"), ID_DO_ADMIN);
            }
            case "nome repetido ao renomear" -> {
                when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(emprego));
                when(categoriaRepository.findByChave("inclusaodigital")).thenReturn(Optional.of(categoria(2L, "Inclusão digital")));
                yield () -> service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest("Inclusão digital", MOTIVO), ID_DO_ADMIN);
            }
            case "categoria inexistente ao renomear" -> {
                when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.empty());
                yield () -> service.atualizar(ID_DA_CATEGORIA, new RenomeacaoCategoriaRequest("Trabalho e renda", MOTIVO), ID_DO_ADMIN);
            }
            case "categoria inexistente ao remover" -> {
                when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.empty());
                yield () -> service.remover(ID_DA_CATEGORIA, new RemocaoCategoriaRequest(MOTIVO), ID_DO_ADMIN);
            }
            case "categoria em uso ao remover" -> {
                when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(emprego));
                when(oportunidadeRepository.existsByCategoriaId(ID_DA_CATEGORIA)).thenReturn(true);
                yield () -> service.remover(ID_DA_CATEGORIA, new RemocaoCategoriaRequest(MOTIVO), ID_DO_ADMIN);
            }
            default -> throw new IllegalArgumentException(caso);
        };

        assertThrows(RuntimeException.class, operacao);

        verify(categoriaRepository, never()).saveAndFlush(any());
        verify(categoriaRepository, never()).delete(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    // ---------- RF-09 / CA-19: nome repetido pela chave (função única, estática e de pacote) ----------

    @ParameterizedTest(name = "\"{0}\" tem a chave \"{1}\"")
    @CsvSource(delimiter = '|', textBlock = """
            Inclusão digital      | inclusaodigital
            InclusaoDigital       | inclusaodigital
            inclusao-digital      | inclusaodigital
            INCLUSÃO DIGITAL!     | inclusaodigital
            Inclusão.Digital      | inclusaodigital
            Inclusão digital 2    | inclusaodigital
            Inclusão Digital 2026 | inclusaodigital
            Inclusa\u0303o digital | inclusaodigital
            Educação              | educacao
            Educação financeira   | educacaofinanceira
            Orientação jurídica   | orientacaojuridica
            Дом                   | дом
            Inf\u043Ermática      | inf\u043Ermatica
            """)
    @DisplayName("RF-09 / CA-19: a chave do nome tira acentos, maiúsculas, dígitos, espaços e pontuação")
    void chaveDe_deveTirarAcentosMaiusculasDigitosEspacosEPontuacao(String nome, String chave) {
        // o acento decomposto (U+0303) sai como o composto; o "о" cirílico continua letra, diferente do latino (RR-24)
        assertThat(CategoriaService.chaveDe(nome)).isEqualTo(chave);
    }

    @Test
    @DisplayName("RF-09 / CA-19: a chave não depende do idioma padrão da máquina (Locale.ROOT)")
    void chaveDe_naoDeveDependerDoIdiomaPadrao() {
        Locale padrao = Locale.getDefault();
        try {
            // em turco, "I".toLowerCase() sem Locale.ROOT seria "ı", e a chave mudaria de máquina para máquina
            Locale.setDefault(Locale.forLanguageTag("tr-TR"));
            assertThat(CategoriaService.chaveDe("INCLUSÃO DIGITAL")).isEqualTo("inclusaodigital");
        } finally {
            Locale.setDefault(padrao);
        }
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"InclusaoDigital", "inclusao-digital", "INCLUSÃO DIGITAL!", "Inclusão.Digital",
            "Inclusão digital 2", "Inclusão Digital 2026"})
    @DisplayName("RF-09 / CA-19: criar com a chave de uma categoria que já existe lança conflito com o nome dela")
    void criar_deveLancarConflitoComONomeGravado_quandoChaveJaExiste(String nome) {
        when(categoriaRepository.findByChave("inclusaodigital")).thenReturn(Optional.of(categoria(2L, "Inclusão digital")));

        ConflitoException erro = assertThrows(ConflitoException.class,
                () -> service.criar(new CategoriaRequest(nome), ID_DO_ADMIN));

        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_INCLUSAO_JA_EXISTE);
        verify(categoriaRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoCategoriaRepository);
    }

    @Test
    @DisplayName("RF-09 / CA-19: renomear para a chave de outra categoria lança conflito com o nome dela, e para a própria chave grava e registra")
    void atualizar_deveConferirAChave_contraOutraCategoriaEContraAPropria() {
        long idDaInclusao = 41L;
        Categoria emprego = categoria(ID_DA_CATEGORIA, "Emprego e renda");
        Categoria inclusao = categoria(idDaInclusao, "Inclusão digital");
        when(categoriaRepository.findById(ID_DA_CATEGORIA)).thenReturn(Optional.of(emprego));
        when(categoriaRepository.findById(idDaInclusao)).thenReturn(Optional.of(inclusao));
        when(categoriaRepository.findByChave("inclusaodigital")).thenReturn(Optional.of(inclusao));

        // outra categoria tem a chave: 409 com o nome dela, nada gravado
        ConflitoException erro = assertThrows(ConflitoException.class, () -> service.atualizar(ID_DA_CATEGORIA,
                new RenomeacaoCategoriaRequest("inclusao digital", MOTIVO), ID_DO_ADMIN));
        assertThat(erro.getMessage()).isEqualTo(MENSAGEM_INCLUSAO_JA_EXISTE);
        verify(categoriaRepository, never()).saveAndFlush(any());
        verifyNoInteractions(decisaoCategoriaRepository);

        // a chave é da própria categoria: só a grafia muda, grava e registra RENOMEADA
        when(categoriaRepository.saveAndFlush(any(Categoria.class))).thenAnswer(chamada -> chamada.getArgument(0));
        CategoriaResponse resposta = service.atualizar(idDaInclusao,
                new RenomeacaoCategoriaRequest("InclusaoDigital", MOTIVO), ID_DO_ADMIN);

        assertThat(resposta.id()).isEqualTo(idDaInclusao);
        assertThat(resposta.nome()).isEqualTo("InclusaoDigital");
        Categoria gravada = categoriaGravada();
        assertThat(campo(gravada, "nome")).isEqualTo("InclusaoDigital");
        assertThat(campo(gravada, "chave")).isEqualTo("inclusaodigital");
        DecisaoCategoria registro = registroGravado();
        assertThat(campo(registro, "acao")).isEqualTo(AcaoCategoria.RENOMEADA);
        assertThat(campo(registro, "nomeAnterior")).isEqualTo("Inclusão digital");
        assertThat(campo(registro, "nomeNovo")).isEqualTo("InclusaoDigital");
    }

    // ---------- RS-16: normalização do nome (função única, estática e de pacote) ----------

    static Stream<Arguments> nomesParaNormalizar() {
        Stream.Builder<Arguments> casos = Stream.builder();
        // passo 1: tabulação, quebras de linha e espaços do Unicode viram espaço comum
        String[] espacos = {"\t", "\n", "\u000B", "\u000C", "\r", "\u0085", " ", " ", " ", " ", " ",
                " ", " ", " ", " ", "　"};
        for (String espaco : espacos) {
            casos.add(Arguments.of(String.format("U+%04X entre as palavras", (int) espaco.charAt(0)),
                    "Inclusão" + espaco + "digital", "Inclusão digital"));
        }
        // passo 2: controle, formato e invisíveis da lista fechada saem, no começo, no meio de uma palavra e no fim
        String[] invisiveis = {"\u0000", "­", "͏", "؜", "ᅟ", "ᅠ", "឴", "᠋", "᠏",
                "​", "‍", "‎", "‮", "⁠", "⁦", "⠀", "ㅤ", "︀", "️", "﻿",
                "ﾠ", "󠄀"};
        for (String invisivel : invisiveis) {
            String codigo = String.format("U+%04X", invisivel.codePointAt(0));
            casos.add(Arguments.of(codigo + " no começo", invisivel + "Inclusão digital", "Inclusão digital"));
            casos.add(Arguments.of(codigo + " no meio de uma palavra", "Inclu" + invisivel + "são digital", "Inclusão digital"));
            casos.add(Arguments.of(codigo + " no fim", "Inclusão digital" + invisivel, "Inclusão digital"));
        }
        // passo 3, depois do 2: o invisível sai antes de os espaços serem reduzidos
        casos.add(Arguments.of("U+200B entre espaços", "  Educação​   financeira ", "Educação financeira"));
        // não troca letras, não tira acentos, não muda maiúsculas e não compõe (NFC)
        casos.add(Arguments.of("maiúsculas e acentos", "ÁGUA e Luz", "ÁGUA e Luz"));
        casos.add(Arguments.of("o cirílico continua", "Infоrmática", "Infоrmática"));
        casos.add(Arguments.of("acento decomposto continua", "Inclusão digital", "Inclusão digital"));
        return casos.build();
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesParaNormalizar")
    @DisplayName("RS-16: a normalização do nome da categoria troca espaços, remove caracteres invisíveis, apara e reduz")
    void normalizarNome_deveTrocarEspacosRemoverInvisiveisAparareReduzir(String caso, String nome, String esperado) {
        assertThat(CategoriaService.normalizarNome(nome)).isEqualTo(esperado);
    }

    static Stream<Arguments> nomesHostis() {
        return Stream.of(
                Arguments.of("200 espaços", " ".repeat(200)),
                Arguments.of("199 espaços e uma letra no fim", " ".repeat(199) + "a"),
                Arguments.of("espaço e U+200B alternados", " ​".repeat(100)),
                Arguments.of("200 U+200B", "​".repeat(200)),
                Arguments.of("200 U+00A0", " ".repeat(200)),
                Arguments.of("tabulação e U+202E alternados", "\t‮".repeat(100)),
                Arguments.of("100 pares de a e espaço", "a ".repeat(100)));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nomesHostis")
    @DisplayName("RS-16: a normalização do nome da categoria termina em tempo curto com 200 caracteres hostis")
    void normalizarNome_deveTerminarEmTempoCurto_com200CaracteresHostis(String caso, String nome) {
        assertThat(nome).hasSize(200);
        assertTimeoutPreemptively(Duration.ofSeconds(1), () -> {
            CategoriaService.normalizarNome(nome);
            // pelo criar, a normalização e as conferências de vazio, tamanho e letra rodam juntas
            assertThrows(CampoInvalidoException.class, () -> service.criar(new CategoriaRequest(nome), ID_DO_ADMIN));
        });
        verifyNoInteractions(categoriaRepository, decisaoCategoriaRepository);
    }
}
