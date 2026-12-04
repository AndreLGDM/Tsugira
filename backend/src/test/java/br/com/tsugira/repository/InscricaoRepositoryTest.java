package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Inscricao;
import br.com.tsugira.model.StatusInscricao;

/**
 * Consultas do InscricaoRepository no MySQL real, schema tsugira_test: a contagem da edição da oportunidade
 * (UC-17; RF-13 / CA-4) e, desde a fatia 5, as listas e a unicidade (UC-19, UC-21, UC-22; RF-19, RF-20, RF-23).
 */
class InscricaoRepositoryTest extends TesteDeIntegracao {

    @Autowired
    private InscricaoRepository inscricaoRepository;

    @Autowired
    private PlatformTransactionManager transacoes;

    private long inserirUsuario(String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Pessoa Fictícia', ?, ?, '1990-05-10', ?, true, NOW())", email, "x".repeat(60), perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    private long inserirOportunidade(long organizacaoId, String titulo) {
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, local, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) "
                + "SELECT ?, MIN(id), ?, 'Oficina gratuita para montar o primeiro currículo.', 'MULHERES', 'PRESENCIAL', 'Recife', "
                + "'PE', 'Rua da Aurora, 100', '2027-03-01', 20, NULL, false, '2027-03-01 09:00:00', NOW(), ? FROM categoria",
                organizacaoId, titulo, titulo.toLowerCase().replaceAll("[^a-z0-9]", ""));
        return jdbc.queryForObject("SELECT MAX(id) FROM oportunidade", Long.class);
    }

    private void inscrever(String email, long oportunidadeId, String status) {
        long cidadao = inserirUsuario(email, "CIDADAO");
        jdbc.update("INSERT INTO inscricao (usuario_id, oportunidade_id, mensagem, status, criado_em) VALUES (?, ?, NULL, ?, NOW())",
                cidadao, oportunidadeId, status);
    }

    private long organizacaoAprovada() {
        long responsavel = inserirUsuario("maria.org@exemplo.com", "ORGANIZACAO");
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, 'Coletivo Travessia', 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, 'APROVADA', "
                + "NULL, NOW())", responsavel);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    /** Inscrição com a data pedida; devolve o id. */
    private long inscricao(long usuarioId, long oportunidadeId, String criadoEm) {
        jdbc.update("INSERT INTO inscricao (usuario_id, oportunidade_id, mensagem, status, criado_em) VALUES (?, ?, NULL, 'PENDENTE', ?)",
                usuarioId, oportunidadeId, criadoEm);
        return jdbc.queryForObject("SELECT MAX(id) FROM inscricao", Long.class);
    }

    private static List<Long> ids(Page<Inscricao> pagina) {
        return pagina.getContent().stream().map(i -> (Long) org.springframework.test.util.ReflectionTestUtils.getField(i, "id")).toList();
    }

    @Test
    @DisplayName("RF-23 / CA-7: as inscrições da oportunidade vêm da mais antiga para a mais recente, com o id como desempate")
    void findByOportunidadeId_deveVirNaOrdemDeChegadaComOIdComoDesempate() {
        long organizacao = organizacaoAprovada();
        long oportunidade = inserirOportunidade(organizacao, "Oficina de curriculo");
        long outra = inserirOportunidade(organizacao, "Curso de informatica");
        long dia30 = inscricao(inserirUsuario("ana@exemplo.com", "CIDADAO"), oportunidade, "2026-11-30 09:00:00");
        long dia28 = inscricao(inserirUsuario("bia@exemplo.com", "CIDADAO"), oportunidade, "2026-11-28 09:00:00");
        long dia29a = inscricao(inserirUsuario("caio@exemplo.com", "CIDADAO"), oportunidade, "2026-11-29 09:00:00");
        long dia29b = inscricao(inserirUsuario("davi@exemplo.com", "CIDADAO"), oportunidade, "2026-11-29 09:00:00");
        inscricao(inserirUsuario("eva@exemplo.com", "CIDADAO"), outra, "2026-11-27 09:00:00");
        Sort ordem = Sort.by(Sort.Order.asc("criadoEm"), Sort.Order.asc("id"));

        Page<Inscricao> primeira = inscricaoRepository.findByOportunidadeId(oportunidade, PageRequest.of(0, 3, ordem));
        Page<Inscricao> segunda = inscricaoRepository.findByOportunidadeId(oportunidade, PageRequest.of(1, 3, ordem));

        assertThat(ids(primeira)).containsExactly(dia28, dia29a, dia29b);
        assertThat(ids(segunda)).containsExactly(dia30);
        assertThat(primeira.getTotalElements()).isEqualTo(4L);
    }

    @Test
    @DisplayName("RF-20 / CA-9: as inscrições da pessoa vêm da mais recente para a mais antiga, com o id como desempate")
    void findByUsuarioId_deveVirDaMaisRecenteParaAMaisAntigaComOIdComoDesempate() {
        long organizacao = organizacaoAprovada();
        long maria = inserirUsuario("maria@exemplo.com", "CIDADAO");
        long joao = inserirUsuario("joao@exemplo.com", "CIDADAO");
        long dia28 = inscricao(maria, inserirOportunidade(organizacao, "Oficina A"), "2026-11-28 09:00:00");
        long dia30 = inscricao(maria, inserirOportunidade(organizacao, "Oficina B"), "2026-11-30 09:00:00");
        long dia29a = inscricao(maria, inserirOportunidade(organizacao, "Oficina C"), "2026-11-29 09:00:00");
        long dia29b = inscricao(maria, inserirOportunidade(organizacao, "Oficina D"), "2026-11-29 09:00:00");
        inscricao(joao, inserirOportunidade(organizacao, "Oficina E"), "2026-12-01 09:00:00");
        Sort ordem = Sort.by(Sort.Order.desc("criadoEm"), Sort.Order.desc("id"));

        Page<Inscricao> primeira = inscricaoRepository.findByUsuarioId(maria, PageRequest.of(0, 3, ordem));
        Page<Inscricao> segunda = inscricaoRepository.findByUsuarioId(maria, PageRequest.of(1, 3, ordem));

        assertThat(ids(primeira)).containsExactly(dia30, dia29b, dia29a);
        assertThat(ids(segunda)).containsExactly(dia28);
        assertThat(primeira.getTotalElements()).isEqualTo(4L);
    }

    @Test
    @DisplayName("RS-11, RF-20 / CA-1, RF-16 / CA-3: as consultas da pessoa só trazem as inscrições dela, e o filtro da oportunidade traz zero ou uma")
    void findByUsuarioIdAndOportunidadeId_deveTrazerSoAInscricaoDaPessoaNaOportunidade() {
        long organizacao = organizacaoAprovada();
        long maria = inserirUsuario("maria@exemplo.com", "CIDADAO");
        long joao = inserirUsuario("joao@exemplo.com", "CIDADAO");
        long oportunidade = inserirOportunidade(organizacao, "Oficina A");
        long outra = inserirOportunidade(organizacao, "Oficina B");
        long daMaria = inscricao(maria, oportunidade, "2026-11-28 09:00:00");
        long daMariaNaOutra = inscricao(maria, outra, "2026-11-29 09:00:00");
        inscricao(joao, oportunidade, "2026-11-30 09:00:00");
        PageRequest pagina = PageRequest.of(0, 20);

        assertThat(ids(inscricaoRepository.findByUsuarioId(maria, pagina))).containsExactlyInAnyOrder(daMaria, daMariaNaOutra);
        assertThat(ids(inscricaoRepository.findByUsuarioIdAndOportunidadeId(maria, oportunidade, pagina))).containsExactly(daMaria);
        long semInscricao = inserirOportunidade(organizacao, "Oficina C");
        assertThat(inscricaoRepository.findByUsuarioIdAndOportunidadeId(maria, semInscricao, pagina).getContent()).isEmpty();
    }

    @Test
    @DisplayName("RF-19 / CA-2: existsByUsuarioIdAndOportunidadeId diz se a pessoa já está inscrita na oportunidade")
    void existsByUsuarioIdAndOportunidadeId_deveConferirAPessoaEAOportunidade() {
        long organizacao = organizacaoAprovada();
        long maria = inserirUsuario("maria@exemplo.com", "CIDADAO");
        long joao = inserirUsuario("joao@exemplo.com", "CIDADAO");
        long oportunidade = inserirOportunidade(organizacao, "Oficina A");
        long outra = inserirOportunidade(organizacao, "Oficina B");
        inscricao(maria, oportunidade, "2026-11-28 09:00:00");

        assertThat(inscricaoRepository.existsByUsuarioIdAndOportunidadeId(maria, oportunidade)).isTrue();
        assertThat(inscricaoRepository.existsByUsuarioIdAndOportunidadeId(maria, outra)).isFalse();
        assertThat(inscricaoRepository.existsByUsuarioIdAndOportunidadeId(joao, oportunidade)).isFalse();
    }

    @Test
    @DisplayName("RF-19 / CA-2, RS-23: a unicidade uk_inscricao_usuario_oportunidade recusa a segunda inscrição da pessoa na mesma oportunidade")
    void inscricaoRepetida_deveSerRecusadaPeloBanco() {
        long organizacao = organizacaoAprovada();
        long maria = inserirUsuario("maria@exemplo.com", "CIDADAO");
        long oportunidade = inserirOportunidade(organizacao, "Oficina A");
        inscricao(maria, oportunidade, "2026-11-28 09:00:00");

        assertThatThrownBy(() -> inscricao(maria, oportunidade, "2026-11-29 09:00:00"))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("uk_inscricao_usuario_oportunidade");
    }

    @Test
    @DisplayName("RF-13 / CA-4: a contagem traz só as inscrições da oportunidade com o status pedido")
    void countByOportunidadeIdAndStatus_deveContarSoDaOportunidadeEDoStatus() {
        long responsavel = inserirUsuario("maria@exemplo.com", "ORGANIZACAO");
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, 'Coletivo Travessia', 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, 'APROVADA', "
                + "NULL, NOW())", responsavel);
        long organizacao = jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
        long oportunidade = inserirOportunidade(organizacao, "Oficina de curriculo");
        long outra = inserirOportunidade(organizacao, "Curso de informatica");
        inscrever("ana@exemplo.com", oportunidade, "ACEITA");
        inscrever("bia@exemplo.com", oportunidade, "ACEITA");
        inscrever("caio@exemplo.com", oportunidade, "PENDENTE");
        inscrever("davi@exemplo.com", oportunidade, "RECUSADA");
        inscrever("eva@exemplo.com", outra, "ACEITA");

        assertThat(inscricaoRepository.countByOportunidadeIdAndStatus(oportunidade, StatusInscricao.ACEITA)).isEqualTo(2L);
        assertThat(inscricaoRepository.countByOportunidadeIdAndStatus(oportunidade, StatusInscricao.PENDENTE)).isEqualTo(1L);
        assertThat(inscricaoRepository.countByOportunidadeIdAndStatus(outra, StatusInscricao.RECUSADA)).isZero();
    }

    // ---------- corrida entre a mensagem e o status (RS-23, RR-14) ----------

    /** Grava direto no banco numa transação própria, confirmada antes de voltar: o outro pedido que chega no meio. */
    private void outroPedidoGrava(String sql, Object... argumentos) {
        TransactionTemplate outra = new TransactionTemplate(transacoes);
        outra.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        outra.executeWithoutResult(estado -> jdbc.update(sql, argumentos));
    }

    private long inscricaoPendenteSemMensagem() {
        long oportunidade = inserirOportunidade(organizacaoAprovada(), "Oficina de curriculo");
        return inscricao(inserirUsuario("ana@exemplo.com", "CIDADAO"), oportunidade, "2026-11-28 09:00:00");
    }

    @Test
    @DisplayName("RS-23, RR-14: a mensagem salva pela inscrição lida antes do aceite não devolve o status a PENDENTE")
    void salvarMensagem_naoDeveRegravarOStatus_quandoOutroPedidoAceitouNoMeio() {
        long id = inscricaoPendenteSemMensagem();

        new TransactionTemplate(transacoes).executeWithoutResult(estado -> {
            Inscricao lida = inscricaoRepository.findById(id).orElseThrow();
            outroPedidoGrava("UPDATE inscricao SET status = 'ACEITA' WHERE id = ?", id);
            lida.setMensagem("Posso participar à tarde.");
            inscricaoRepository.save(lida);
        });

        Map<String, Object> linha = jdbc.queryForMap("SELECT status, mensagem FROM inscricao WHERE id = ?", id);
        assertThat(linha.get("status")).isEqualTo("ACEITA");
        assertThat(linha.get("mensagem")).isEqualTo("Posso participar à tarde.");
    }

    @Test
    @DisplayName("RS-23, RR-14: o status gravado pela inscrição lida antes da edição não regrava a mensagem antiga")
    void salvarStatus_naoDeveRegravarAMensagem_quandoOutroPedidoEditouNoMeio() {
        long id = inscricaoPendenteSemMensagem();

        new TransactionTemplate(transacoes).executeWithoutResult(estado -> {
            Inscricao lida = inscricaoRepository.findById(id).orElseThrow();
            outroPedidoGrava("UPDATE inscricao SET mensagem = ? WHERE id = ?", "Posso participar à tarde.", id);
            lida.setStatus(StatusInscricao.ACEITA);
            inscricaoRepository.saveAndFlush(lida);
        });

        Map<String, Object> linha = jdbc.queryForMap("SELECT status, mensagem FROM inscricao WHERE id = ?", id);
        assertThat(linha.get("status")).isEqualTo("ACEITA");
        assertThat(linha.get("mensagem")).isEqualTo("Posso participar à tarde.");
    }
}
