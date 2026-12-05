package br.com.tsugira.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.mail.MailSendException;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.RemetenteSimulado.Envio;
import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.dto.PedidoRedefinicaoRequest;
import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.RedefinicaoSenha;
import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.RedefinicaoSenhaRepository;
import br.com.tsugira.repository.UsuarioRepository;

/**
 * O envio do link de redefinição, com o banco real e o remetente simulado (UC-36; RS-36, RS-37,
 * RS-41, RS-33). O método é assíncrono: o teste espera o envio no remetente simulado.
 */
@ExtendWith(OutputCaptureExtension.class)
class LinkRedefinicaoServiceTest extends TesteDeIntegracao {

    @Autowired
    private LinkRedefinicaoService linkRedefinicaoService;

    @Autowired
    private RedefinicaoSenhaService redefinicaoSenhaService;

    private static String sha256(String texto) throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(texto.getBytes(StandardCharsets.UTF_8)));
    }

    private List<Map<String, Object>> pedidosNoBanco() {
        return jdbc.queryForList("SELECT usuario_id, token_hash, vence_em FROM redefinicao_senha");
    }

    private long maria() {
        return gravarUsuario("Maria Souza", "maria@exemplo.com", "Tsugira#2026a", "CIDADAO");
    }

    @Test
    @DisplayName("RS-37: o token tem 32 bytes aleatórios e só o hash SHA-256 é gravado")
    void enviar_deveGerarTokenDe32BytesEGravarSoOHash() throws Exception {
        long id = maria();

        linkRedefinicaoService.enviar("maria@exemplo.com");
        Envio envio = remetente.proximo();

        assertThat(envio.usuarioId()).isEqualTo(id);
        assertThat(envio.destinatario()).isEqualTo("maria@exemplo.com");
        assertThat(envio.token()).hasSize(43).matches("[A-Za-z0-9_-]{43}");
        assertThat(Base64.getUrlDecoder().decode(envio.token())).hasSize(32);
        List<Map<String, Object>> pedidos = pedidosNoBanco();
        assertThat(pedidos).hasSize(1);
        assertThat((String) pedidos.get(0).get("token_hash")).isEqualToIgnoringCase(sha256(envio.token()));
        assertThat(pedidos.toString()).doesNotContain(envio.token());
    }

    @Test
    @DisplayName("RS-37: dois pedidos geram tokens diferentes")
    void enviar_deveGerarTokensDiferentes() {
        maria();

        linkRedefinicaoService.enviar("maria@exemplo.com");
        String primeiro = remetente.proximo().token();
        linkRedefinicaoService.enviar("maria@exemplo.com");
        String segundo = remetente.proximo().token();

        assertThat(segundo).isNotEqualTo(primeiro);
    }

    @Test
    @DisplayName("RS-37: o registro vence 30 minutos depois do pedido")
    void enviar_deveGravarVencimentoEm30Minutos() {
        maria();
        LocalDateTime agora = LocalDateTime.now(relogio);

        linkRedefinicaoService.enviar("maria@exemplo.com");
        remetente.proximo();

        assertThat((LocalDateTime) pedidosNoBanco().get(0).get("vence_em"))
                .isCloseTo(agora.plusMinutes(30), within(1, ChronoUnit.SECONDS));
    }

    @Test
    @DisplayName("RS-37: um novo pedido substitui o registro anterior da conta")
    void enviar_deveSubstituirOPedidoAnterior() throws Exception {
        maria();

        linkRedefinicaoService.enviar("maria@exemplo.com");
        remetente.proximo();
        relogio.avancar(Duration.ofMinutes(5));
        linkRedefinicaoService.enviar("maria@exemplo.com");
        Envio segundo = remetente.proximo();

        List<Map<String, Object>> pedidos = pedidosNoBanco();
        assertThat(pedidos).hasSize(1);
        assertThat((String) pedidos.get(0).get("token_hash")).isEqualToIgnoringCase(sha256(segundo.token()));
    }

    @Test
    @DisplayName("RS-41: o link começa com a origem configurada e leva o token no fragmento")
    void enviar_deveMontarOLinkComAOrigemEOFragmento() {
        maria();

        linkRedefinicaoService.enviar("maria@exemplo.com");
        Envio envio = remetente.proximo();

        assertThat(envio.link()).isEqualTo(ORIGEM_DO_FRONTEND + "/nova-senha#token=" + envio.token());
    }

    @Test
    @DisplayName("RS-36: conta ausente ou desativada não grava pedido nem recebe link")
    void enviar_naoDeveFazerNada_quandoContaAusenteOuInativa() {
        long id = maria();
        jdbc.update("UPDATE usuario SET ativo = false WHERE id = ?", id);

        linkRedefinicaoService.enviar("maria@exemplo.com");
        linkRedefinicaoService.enviar("ninguem@exemplo.com");

        remetente.nenhumEnvioEm(Duration.ofMillis(800));
        assertThat(pedidosNoBanco()).isEmpty();
    }

    @Test
    @DisplayName("RS-42: falha no envio registra só o id da conta")
    void enviar_deveCapturarAFalhaDoEnvio_eLogarSoOIdEOTipo(CapturedOutput saida) throws Exception {
        long id = maria();
        remetente.falharCom(new IllegalStateException("falha simulada para maria@exemplo.com"));

        linkRedefinicaoService.enviar("maria@exemplo.com");

        long limite = System.currentTimeMillis() + 5_000;
        while (!saida.getAll().contains("IllegalStateException") && System.currentTimeMillis() < limite) {
            Thread.sleep(50);
        }
        assertThat(saida.getAll()).contains("IllegalStateException").contains(String.valueOf(id));
        assertThat(saida.getAll()).doesNotContain("maria@exemplo.com", "falha simulada", "Maria Souza", "#token=");
    }

    @Test
    @DisplayName("RS-36: maiúsculas e espaços no e-mail encontram a mesma conta")
    void enviar_maiusculasEEspacos_devemEncontrarAMesmaConta() {
        long id = maria();

        // o pedido normaliza o e-mail (Usuario.normalizarEmail) antes de agendar o envio
        redefinicaoSenhaService.pedirRedefinicao(new PedidoRedefinicaoRequest("  Maria@EXEMPLO.com "));

        Envio envio = remetente.proximo();
        assertThat(envio.usuarioId()).isEqualTo(id);
        assertThat(envio.destinatario()).isEqualTo("maria@exemplo.com");
    }

    // ---------- RS-42 (fatia 6): o trabalho assíncrono não deixa exceção escapar ----------

    private static final long ID_DA_CONTA = 987_654L;

    static Stream<Arguments> pontosDeFalha() {
        RuntimeException causa = new IllegalStateException("causa com maria@exemplo.com");
        return Stream.of(
                Arguments.of("consulta da conta",
                        new DataAccessResourceFailureException("falha ao ler maria@exemplo.com", causa), false),
                Arguments.of("gravação do token",
                        new DataIntegrityViolationException("falha ao gravar o pedido de maria@exemplo.com", causa), true),
                Arguments.of("envio", new MailSendException("falha ao enviar para maria@exemplo.com", causa), true));
    }

    @ParameterizedTest(name = "falha na {0}")
    @MethodSource("pontosDeFalha")
    @DisplayName("RS-42: qualquer falha do trabalho assíncrono registra só o id da conta e o tipo do erro")
    void enviar_qualquerFalha_deveRegistrarSoOIdEONomeSimplesDoTipo(String ponto, RuntimeException falha, boolean contaEncontrada,
            CapturedOutput saida) {
        UsuarioRepository usuarios = mock(UsuarioRepository.class);
        RedefinicaoSenhaRepository pedidos = mock(RedefinicaoSenhaRepository.class);
        EmailSender envio = mock(EmailSender.class);
        Usuario maria = new Usuario();
        ReflectionTestUtils.setField(maria, "id", ID_DA_CONTA);
        maria.setNome("Maria Souza");
        maria.setEmail("maria@exemplo.com");
        maria.setPerfil(Perfil.CIDADAO);
        maria.setAtivo(true);
        if (ponto.equals("consulta da conta")) {
            when(usuarios.findByEmail("maria@exemplo.com")).thenThrow(falha);
        } else {
            when(usuarios.findByEmail("maria@exemplo.com")).thenReturn(Optional.of(maria));
            when(pedidos.findByUsuarioId(ID_DA_CONTA)).thenReturn(Optional.empty());
        }
        if (ponto.equals("gravação do token")) {
            when(pedidos.saveAndFlush(any(RedefinicaoSenha.class))).thenThrow(falha);
        }
        if (ponto.equals("envio")) {
            doThrow(falha).when(envio).enviarLinkRedefinicao(anyLong(), anyString(), anyString());
        }
        // chamado direto, sem o proxy do @Async: a falha acontece na própria thread do teste
        LinkRedefinicaoService servico = new LinkRedefinicaoService(usuarios, pedidos, envio,
                Clock.fixed(Instant.parse("2026-12-04T13:00:00Z"), ZoneId.of("America/Sao_Paulo")), ORIGEM_DO_FRONTEND);
        int marca = saida.getAll().length();

        assertThatCode(() -> servico.enviar("maria@exemplo.com")).doesNotThrowAnyException();

        String log = saida.getAll().substring(marca);
        assertThat(log).contains(falha.getClass().getSimpleName());
        // o nome simples, sem o pacote, e nada da mensagem, da causa nem do rastro (RS-33)
        assertThat(log).doesNotContain(falha.getClass().getName(), "maria@exemplo.com", "falha ao", "causa com",
                "Maria Souza", "#token=", "nova-senha", "	at ", "Caused by");
        if (contaEncontrada) {
            assertThat(log).contains(String.valueOf(ID_DA_CONTA));
        }
    }
}
