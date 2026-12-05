package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.StatusOrganizacao;

/** Consultas de organizacao no MySQL real, schema tsugira_test (UC-25, UC-26, UC-44, ADR-014). */
class OrganizacaoRepositoryTest extends TesteDeIntegracao {

    private static final PageRequest PRIMEIRA_PAGINA = PageRequest.of(0, 20, Sort.by("id"));

    @Autowired
    private OrganizacaoRepository organizacaoRepository;

    private long inserirUsuario(String email) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Responsável Fictício', ?, ?, '1990-05-10', 'ORGANIZACAO', true, NOW())", email, "x".repeat(60));
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    /** Insere a organização; usuarioId nulo é a organização cujo responsável excluiu a conta (ADR-014). */
    private long inserirOrganizacao(Long usuarioId, String nome, String status) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, ?, 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, ?, NULL, NOW())",
                usuarioId, nome, status);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    @Test
    @DisplayName("RF-08 / CA-1: o filtro PENDENTE traz só as pendentes com responsável; a de responsável excluído não aparece")
    void findByStatusAndUsuarioIsNotNull_deveTrazerSoAsDoStatusComResponsavel() {
        inserirOrganizacao(inserirUsuario("a@exemplo.com"), "Coletivo Travessia", "PENDENTE");
        inserirOrganizacao(inserirUsuario("b@exemplo.com"), "Associação Nova Aurora", "PENDENTE");
        inserirOrganizacao(inserirUsuario("c@exemplo.com"), "Rede Ponte Aberta", "APROVADA");
        inserirOrganizacao(null, "Grupo Sem Responsável", "PENDENTE");

        Page<Organizacao> pagina = organizacaoRepository.findByStatusAndUsuarioIsNotNull(StatusOrganizacao.PENDENTE, PRIMEIRA_PAGINA);

        assertThat(pagina.getContent()).extracting(Organizacao::getNome)
                .containsExactly("Coletivo Travessia", "Associação Nova Aurora");
        assertThat(pagina.getTotalElements()).isEqualTo(2);
    }

    @Test
    @DisplayName("RF-08 / CA-10, RF-27 / CA-6: sem filtro, traz todas as organizações com responsável, em qualquer status")
    void findByUsuarioIsNotNull_deveTrazerTodasComResponsavel() {
        inserirOrganizacao(inserirUsuario("a@exemplo.com"), "Coletivo Travessia", "PENDENTE");
        inserirOrganizacao(inserirUsuario("b@exemplo.com"), "Associação Nova Aurora", "REJEITADA");
        inserirOrganizacao(inserirUsuario("c@exemplo.com"), "Rede Ponte Aberta", "APROVADA");
        inserirOrganizacao(null, "Grupo Sem Responsável", "APROVADA");

        Page<Organizacao> pagina = organizacaoRepository.findByUsuarioIsNotNull(PRIMEIRA_PAGINA);

        assertThat(pagina.getContent()).extracting(Organizacao::getNome)
                .containsExactly("Coletivo Travessia", "Associação Nova Aurora", "Rede Ponte Aberta");
    }

    @Test
    @DisplayName("RF-08 / CA-7: a busca por id encontra a organização com responsável e não encontra a de responsável excluído nem id inexistente")
    void findByIdAndUsuarioIsNotNull_deveIgnorarOrganizacaoSemResponsavel() {
        long comResponsavel = inserirOrganizacao(inserirUsuario("a@exemplo.com"), "Coletivo Travessia", "PENDENTE");
        long semResponsavel = inserirOrganizacao(null, "Grupo Sem Responsável", "PENDENTE");

        assertThat(organizacaoRepository.findByIdAndUsuarioIsNotNull(comResponsavel))
                .hasValueSatisfying(organizacao -> assertThat(organizacao.getNome()).isEqualTo("Coletivo Travessia"));
        assertThat(organizacaoRepository.findByIdAndUsuarioIsNotNull(semResponsavel)).isEmpty();
        assertThat(organizacaoRepository.findByIdAndUsuarioIsNotNull(semResponsavel + 1000)).isEmpty();
    }

    @Test
    @DisplayName("RS-48: a leitura das outras organizações conta a sem responsável e não conta a própria, em qualquer status e em ordem de id (RF-08 / CA-21)")
    void findByIdNotOrderByIdAsc_deveTrazerAsOutrasInclusiveSemResponsavel() {
        inserirOrganizacao(inserirUsuario("a@exemplo.com"), "DEFENSORIA PUBLICA DE PE", "APROVADA");
        long analisada = inserirOrganizacao(inserirUsuario("b@exemplo.com"), "Defensoria Pública de PE", "PENDENTE");
        inserirOrganizacao(null, "defensoria pública de pe", "REJEITADA");
        inserirOrganizacao(inserirUsuario("c@exemplo.com"), "Defensoria Pública de PB", "PENDENTE");

        List<Organizacao> outras = organizacaoRepository.findByIdNotOrderByIdAsc(analisada);

        // o filtro pela chave do nome é do service (TextoNormalizado.chaveDeComparacao, dos dois lados)
        assertThat(outras).extracting(Organizacao::getNome)
                .containsExactly("DEFENSORIA PUBLICA DE PE", "defensoria pública de pe", "Defensoria Pública de PB");
        assertThat(outras).extracting(Organizacao::getStatus)
                .containsExactly(StatusOrganizacao.APROVADA, StatusOrganizacao.REJEITADA, StatusOrganizacao.PENDENTE);
    }

    @Test
    @DisplayName("RF-08 / CA-23, RS-15: gravar a organização a partir de uma leitura antiga falha pela versão")
    void save_deveFalharPelaVersao_quandoAEntidadeFoiLidaAntesDeOutraGravacao() {
        long id = inserirOrganizacao(inserirUsuario("a@exemplo.com"), "Coletivo Travessia", "PENDENTE");
        // duas leituras da mesma versão: a do ADMIN e a do responsável, por exemplo
        Organizacao primeiraLeitura = organizacaoRepository.findById(id).orElseThrow();
        Organizacao leituraAntiga = organizacaoRepository.findById(id).orElseThrow();
        primeiraLeitura.setDescricao("Descrição gravada primeiro, com texto suficiente.");
        organizacaoRepository.save(primeiraLeitura);
        leituraAntiga.setDescricao("Descrição que chegou depois, a partir da leitura antiga.");

        assertThrows(OptimisticLockingFailureException.class, () -> organizacaoRepository.save(leituraAntiga));

        assertThat(jdbc.queryForObject("SELECT descricao FROM organizacao WHERE id = ?", String.class, id))
                .isEqualTo("Descrição gravada primeiro, com texto suficiente.");
        assertThat(jdbc.queryForObject("SELECT versao FROM organizacao WHERE id = ?", Long.class, id)).isEqualTo(1L);
    }

    // ---------- fatia 6 ----------

    @Test
    @DisplayName("RF-08 / CA-33: findByUsuarioIsNull traz só as de conta excluída")
    void findByUsuarioIsNull_deveTrazerSoAsDeContaExcluida() {
        inserirOrganizacao(inserirUsuario("a@exemplo.com"), "Coletivo Travessia", "PENDENTE");
        inserirOrganizacao(null, "Grupo Sem Responsável", "APROVADA");
        inserirOrganizacao(null, "Rede Sem Dona", "REJEITADA");

        Page<Organizacao> pagina = organizacaoRepository.findByUsuarioIsNull(PRIMEIRA_PAGINA);

        assertThat(pagina.getContent()).extracting(Organizacao::getNome).containsExactly("Grupo Sem Responsável", "Rede Sem Dona");
        assertThat(pagina.getTotalElements()).isEqualTo(2);
    }

    @Test
    @DisplayName("RF-27 / CA-6: conta_excluida_em é gravada e lida pela entidade")
    void contaExcluidaEm_deveSerGravadaELidaPelaEntidade() {
        long semData = inserirOrganizacao(inserirUsuario("a@exemplo.com"), "Coletivo Travessia", "APROVADA");
        long comData = inserirOrganizacao(null, "Grupo Sem Responsável", "PENDENTE");
        // DATETIME sem fração: o valor do teste tem segundos inteiros
        LocalDateTime gravadaPeloBanco = LocalDateTime.of(2026, 12, 4, 10, 15, 30);
        jdbc.update("UPDATE organizacao SET conta_excluida_em = ? WHERE id = ?", gravadaPeloBanco, comData);

        // leitura: a coluna chega à entidade, e a organização com responsável a tem nula
        assertThat(ReflectionTestUtils.getField(organizacaoRepository.findById(comData).orElseThrow(), "contaExcluidaEm"))
                .isEqualTo(gravadaPeloBanco);
        Organizacao comResponsavel = organizacaoRepository.findById(semData).orElseThrow();
        assertThat(ReflectionTestUtils.getField(comResponsavel, "contaExcluidaEm")).isNull();

        // gravação: o valor da entidade chega à coluna
        LocalDateTime gravadaPelaEntidade = LocalDateTime.of(2026, 12, 4, 11, 0, 5);
        ReflectionTestUtils.setField(comResponsavel, "contaExcluidaEm", gravadaPelaEntidade);
        organizacaoRepository.saveAndFlush(comResponsavel);

        assertThat(jdbc.queryForObject("SELECT conta_excluida_em FROM organizacao WHERE id = ?", LocalDateTime.class, semData))
                .isEqualTo(gravadaPelaEntidade);
    }

    private void gravarCnpj(long organizacaoId, String cnpj) {
        jdbc.update("UPDATE organizacao SET cnpj = ? WHERE id = ?", cnpj, organizacaoId);
    }

    @Test
    @DisplayName("RF-08 / CA-38, RS-18: findByCnpjStartingWith traz as outras da mesma raiz, com ou sem responsável, por ordem de cadastro")
    void findByCnpjStartingWithAndIdNot_deveTrazerAsOutrasDaMesmaRaiz() {
        long analisada = inserirOrganizacao(inserirUsuario("a@exemplo.com"), "Coletivo Travessia", "PENDENTE");
        long mesmoNumero = inserirOrganizacao(inserirUsuario("b@exemplo.com"), "Associação Nova Aurora", "APROVADA");
        long filialSemResponsavel = inserirOrganizacao(null, "Filial Travessia", "REJEITADA");
        long outraEmpresa = inserirOrganizacao(inserirUsuario("c@exemplo.com"), "Rede Ponte Aberta", "APROVADA");
        inserirOrganizacao(inserirUsuario("d@exemplo.com"), "Grupo Sem CNPJ", "PENDENTE");
        gravarCnpj(analisada, "11222333000181");
        gravarCnpj(mesmoNumero, "11222333000181");
        gravarCnpj(filialSemResponsavel, "11222333000262");
        gravarCnpj(outraEmpresa, "99988777000173");

        List<Organizacao> repetidas = organizacaoRepository.findByCnpjStartingWithAndIdNotOrderByIdAsc("11222333", analisada);

        assertThat(repetidas).extracting(Organizacao::getId).containsExactly(mesmoNumero, filialSemResponsavel);
    }

    @Test
    @DisplayName("RS-18: a raiz é parâmetro: % e _ não viram curinga")
    void findByCnpjStartingWithAndIdNot_naoDeveTratarARaizComoCuringa() {
        long analisada = inserirOrganizacao(inserirUsuario("a@exemplo.com"), "Coletivo Travessia", "PENDENTE");
        gravarCnpj(inserirOrganizacao(inserirUsuario("b@exemplo.com"), "Associação Nova Aurora", "APROVADA"), "11222333000181");

        assertThat(organizacaoRepository.findByCnpjStartingWithAndIdNotOrderByIdAsc("%", analisada)).isEmpty();
        assertThat(organizacaoRepository.findByCnpjStartingWithAndIdNotOrderByIdAsc("1122233_", analisada)).isEmpty();
    }
}
