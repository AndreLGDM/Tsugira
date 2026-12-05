package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.BeanUtils;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.RelogioAjustavel;
import br.com.tsugira.dto.PedidoRedefinicaoRequest;
import br.com.tsugira.dto.RedefinicaoSenhaRequest;
import br.com.tsugira.dto.RedefinicaoSenhaResponse;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.MuitasTentativasException;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.RedefinicaoSenha;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.RedefinicaoSenhaRepository;
import br.com.tsugira.repository.UsuarioRepository;

/** Pedido e redefinição de senha, sem banco (UC-36, UC-37; RS-36 a RS-40, RS-47). */
@ExtendWith(MockitoExtension.class)
class RedefinicaoSenhaServiceTest {

    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 0);
    private static final String TOKEN = "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789-_AbCdE";
    private static final String SENHA_ANTERIOR = "Tsugira#2026a";
    private static final String NOVA_SENHA = "Travessia#2027";
    private static final String LINK_NAO_VALE = "Este link não vale mais. Peça um novo.";

    @Mock
    private LimiteRedefinicaoService limiteRedefinicaoService;

    @Mock
    private LinkRedefinicaoService linkRedefinicaoService;

    @Mock
    private RedefinicaoSenhaRepository redefinicaoSenhaRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private TentativaLoginService tentativaLoginService;

    @Spy
    private PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(4);

    // o "agora" do consumo e de senhaAlteradaEm vem do relógio injetado (RS-37, RS-40)
    @Spy
    private RelogioAjustavel relogio = RelogioAjustavel.em(AGORA);

    @InjectMocks
    private RedefinicaoSenhaService service;

    private Usuario maria(boolean ativa) {
        Usuario usuario = new Usuario();
        ReflectionTestUtils.setField(usuario, "id", 7L);
        usuario.setNome("Maria Souza");
        usuario.setEmail("maria@exemplo.com");
        usuario.setSenha(new BCryptPasswordEncoder(4).encode(SENHA_ANTERIOR));
        usuario.setDataNascimento(LocalDate.of(1990, 5, 10));
        usuario.setPerfil(Perfil.CIDADAO);
        usuario.setAtivo(ativa);
        return usuario;
    }

    /** O registro do pedido, com os campos de classes.md, por reflexão (sem supor construtor nem setters). */
    private RedefinicaoSenha pedidoGravado(Usuario usuario) {
        RedefinicaoSenha registro = BeanUtils.instantiateClass(RedefinicaoSenha.class);
        ReflectionTestUtils.setField(registro, "usuario", usuario);
        ReflectionTestUtils.setField(registro, "tokenHash", RedefinicaoSenha.hashDe(TOKEN));
        ReflectionTestUtils.setField(registro, "venceEm", AGORA.plusMinutes(20));
        return registro;
    }

    private Usuario linkValidoDe(Usuario usuario) {
        String hash = RedefinicaoSenha.hashDe(TOKEN);
        when(redefinicaoSenhaRepository.findByTokenHash(hash)).thenReturn(Optional.of(pedidoGravado(usuario)));
        when(redefinicaoSenhaRepository.consumir(hash, AGORA)).thenReturn(1);
        return usuario;
    }

    private Usuario salvo() {
        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(captor.capture());
        return captor.getValue();
    }

    // ---------- pedirRedefinicao (UC-36) ----------

    @Test
    @DisplayName("RS-36: o pedido só confere os limites e agenda")
    void pedirRedefinicao_deveSoConferirOLimiteEAgendar() {
        service.pedirRedefinicao(new PedidoRedefinicaoRequest(" Maria@Exemplo.com "));

        InOrder ordem = inOrder(limiteRedefinicaoService, linkRedefinicaoService);
        ordem.verify(limiteRedefinicaoService).registrarPedido("maria@exemplo.com");
        ordem.verify(linkRedefinicaoService).enviar("maria@exemplo.com");
        // nada depende de a conta existir: sem banco, sem token, sem envio aqui
        verifyNoInteractions(usuarioRepository, redefinicaoSenhaRepository, passwordEncoder, tentativaLoginService);
    }

    @Test
    @DisplayName("RS-36: e-mail acima de 254 caracteres não agenda envio")
    void pedirRedefinicao_naoDeveAgendar_quandoEmailAcimaDe254() {
        service.pedirRedefinicao(new PedidoRedefinicaoRequest("a".repeat(243) + "@exemplo.com"));

        verify(linkRedefinicaoService, never()).enviar(anyString());
        verifyNoInteractions(usuarioRepository, redefinicaoSenhaRepository);
    }

    @Test
    @DisplayName("RS-38: com o limite do e-mail atingido, o 429 sobe e nada é agendado")
    void pedirRedefinicao_naoDeveAgendar_quandoLimiteAtingido() {
        doThrow(new MuitasTentativasException("Muitos pedidos. Aguarde até 1 hora e tente de novo."))
                .when(limiteRedefinicaoService).registrarPedido("maria@exemplo.com");

        assertThrows(MuitasTentativasException.class,
                () -> service.pedirRedefinicao(new PedidoRedefinicaoRequest("maria@exemplo.com")));

        verify(linkRedefinicaoService, never()).enviar(anyString());
    }

    // ---------- redefinirSenha (UC-37) ----------

    @Test
    @DisplayName("RS-39: a redefinição grava a nova senha como hash BCrypt e zera o contador de tentativas")
    void redefinirSenha_deveGravarANovaSenhaEmBCrypt() {
        linkValidoDe(maria(true));

        RedefinicaoSenhaResponse resposta = service.redefinirSenha(new RedefinicaoSenhaRequest(TOKEN, NOVA_SENHA));

        String hash = salvo().getSenha();
        assertThat(hash).startsWith("$2").isNotEqualTo(NOVA_SENHA);
        assertThat(new BCryptPasswordEncoder().matches(NOVA_SENHA, hash)).isTrue();
        assertThat(resposta.senhaIgualAnterior()).isFalse();
        verify(tentativaLoginService).registrarSucesso("maria@exemplo.com");
    }

    @Test
    @DisplayName("RS-39: a redefinição não muda perfil, situação, e-mail nem nome")
    void redefinirSenha_naoDeveMudarOutrosDados() {
        linkValidoDe(maria(true));

        service.redefinirSenha(new RedefinicaoSenhaRequest(TOKEN, NOVA_SENHA));

        Usuario gravada = salvo();
        assertThat(gravada.getPerfil()).isEqualTo(Perfil.CIDADAO);
        assertThat(gravada.isAtivo()).isTrue();
        assertThat(gravada.getEmail()).isEqualTo("maria@exemplo.com");
        assertThat(gravada.getNome()).isEqualTo("Maria Souza");
    }

    @Test
    @DisplayName("RS-40: a troca e a redefinição gravam o instante truncado para o segundo")
    void redefinirSenha_deveGravarSenhaAlteradaEmTruncado() {
        relogio.avancar(Duration.ofMillis(2_400));
        String hash = RedefinicaoSenha.hashDe(TOKEN);
        when(redefinicaoSenhaRepository.findByTokenHash(hash)).thenReturn(Optional.of(pedidoGravado(maria(true))));
        when(redefinicaoSenhaRepository.consumir(any(), any())).thenReturn(1);

        service.redefinirSenha(new RedefinicaoSenhaRequest(TOKEN, NOVA_SENHA));

        assertThat(ReflectionTestUtils.getField(salvo(), "senhaAlteradaEm")).isEqualTo(AGORA.plusSeconds(2));
    }

    @Test
    @DisplayName("RS-47: na redefinição, a comparação com a senha anterior só acontece junto da gravação")
    void redefinirSenha_deveCompararComASenhaAnterior_soDepoisDeGastarOLink() {
        String hashAnterior = linkValidoDe(maria(true)).getSenha();

        RedefinicaoSenhaResponse resposta = service.redefinirSenha(new RedefinicaoSenhaRequest(TOKEN, SENHA_ANTERIOR));

        assertThat(resposta.senhaIgualAnterior()).isTrue();
        InOrder ordem = inOrder(redefinicaoSenhaRepository, passwordEncoder, usuarioRepository);
        ordem.verify(redefinicaoSenhaRepository).consumir(RedefinicaoSenha.hashDe(TOKEN), AGORA);
        ordem.verify(passwordEncoder).matches(SENHA_ANTERIOR, hashAnterior);
        ordem.verify(passwordEncoder).encode(SENHA_ANTERIOR);
        ordem.verify(usuarioRepository).save(any(Usuario.class));
    }

    @Test
    @DisplayName("RS-38: link que não vale não chega ao BCrypt")
    void redefinirSenha_deveRecusarSemBCrypt_quandoLinkDesconhecido() {
        when(redefinicaoSenhaRepository.findByTokenHash(RedefinicaoSenha.hashDe(TOKEN))).thenReturn(Optional.empty());

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.redefinirSenha(new RedefinicaoSenhaRequest(TOKEN, NOVA_SENHA)));

        assertThat(erro.getCampo()).isEqualTo("token");
        assertThat(erro.getMessage()).isEqualTo(LINK_NAO_VALE);
        verify(redefinicaoSenhaRepository, never()).consumir(any(), any());
        verifyNoInteractions(passwordEncoder, tentativaLoginService);
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    @DisplayName("RS-37: link vencido ou já gasto (consumir devolve 0) recebe a mesma recusa e não chega ao BCrypt")
    void redefinirSenha_deveRecusar_quandoConsumoNaoAcontece() {
        String hash = RedefinicaoSenha.hashDe(TOKEN);
        when(redefinicaoSenhaRepository.findByTokenHash(hash)).thenReturn(Optional.of(pedidoGravado(maria(true))));
        when(redefinicaoSenhaRepository.consumir(hash, AGORA)).thenReturn(0);

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.redefinirSenha(new RedefinicaoSenhaRequest(TOKEN, NOVA_SENHA)));

        assertThat(erro.getCampo()).isEqualTo("token");
        assertThat(erro.getMessage()).isEqualTo(LINK_NAO_VALE);
        verifyNoInteractions(passwordEncoder, tentativaLoginService);
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    @DisplayName("RS-39: conta desativada depois do pedido não redefine a senha")
    void redefinirSenha_deveRecusar_quandoContaDesativada() {
        when(redefinicaoSenhaRepository.findByTokenHash(RedefinicaoSenha.hashDe(TOKEN)))
                .thenReturn(Optional.of(pedidoGravado(maria(false))));

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class,
                () -> service.redefinirSenha(new RedefinicaoSenhaRequest(TOKEN, NOVA_SENHA)));

        assertThat(erro.getMessage()).isEqualTo(LINK_NAO_VALE);
        verify(redefinicaoSenhaRepository, never()).consumir(any(), any());
        verifyNoInteractions(passwordEncoder);
        verify(usuarioRepository, never()).save(any());
    }
}
