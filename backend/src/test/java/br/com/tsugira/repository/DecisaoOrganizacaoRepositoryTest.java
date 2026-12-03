package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.function.Supplier;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.ConferenciaAprovacao;
import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;

/** Consultas do histórico de decisões no MySQL real, schema tsugira_test (UC-25, UC-26, UC-43, UC-44; RS-15). */
class DecisaoOrganizacaoRepositoryTest extends TesteDeIntegracao {

    private static final LocalDateTime DEZ_HORAS = LocalDateTime.of(2026, 12, 1, 10, 0);
    private static final LocalDateTime DEZ_E_MEIA = LocalDateTime.of(2026, 12, 1, 10, 30);

    @Autowired
    private DecisaoOrganizacaoRepository decisaoOrganizacaoRepository;

    @Autowired
    private OrganizacaoRepository organizacaoRepository;

    @Autowired
    private PlatformTransactionManager transacoes;

    private long inserirUsuario(String email, String perfil) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Pessoa Fictícia', ?, ?, ?, ?, true, NOW())",
                email, "x".repeat(60), "ADMIN".equals(perfil) ? null : "1990-05-10", perfil);
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = ?", Long.class, email);
    }

    private long inserirOrganizacao(String email, String nome) {
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "VALUES (?, ?, 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, 'PENDENTE', NULL, NOW())",
                inserirUsuario(email, "ORGANIZACAO"), nome);
        return jdbc.queryForObject("SELECT MAX(id) FROM organizacao", Long.class);
    }

    /** Rejeição gravada direto no banco; o motivo identifica o registro no teste. */
    private void inserirRejeicao(long organizacaoId, long autorId, String motivo, LocalDateTime decididoEm) {
        jdbc.update("INSERT INTO decisao_organizacao (organizacao_id, decisao, motivo, autor_id, decidido_em) "
                + "VALUES (?, 'REJEITADA', ?, ?, ?)", organizacaoId, motivo, autorId, decididoEm);
    }

    private <T> T emUmaTransacao(Supplier<T> leitura) {
        // as conferências são lidas da tabela filha dentro da transação de leitura (UC-43)
        TransactionTemplate template = new TransactionTemplate(transacoes);
        template.setReadOnly(true);
        return template.execute(estado -> leitura.get());
    }

    @Test
    @DisplayName("RF-08 / CA-16: a decisão é gravada e lida com as conferências, a observação e a cópia dos dados")
    void save_deveGravarEDevolverConferenciasObservacaoECopia() {
        long organizacaoId = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia");
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");
        DecisaoOrganizacao decisao = new DecisaoOrganizacao();
        decisao.setOrganizacao(organizacaoRepository.findById(organizacaoId).orElseThrow());
        decisao.setDecisao(StatusOrganizacao.APROVADA);
        decisao.setConferencias(new HashSet<>(Set.of(ConferenciaAprovacao.SITE_OU_REDE_SOCIAL, ConferenciaAprovacao.CONTATO)));
        decisao.setObservacao("Site e telefone conferidos com a coordenadora.");
        decisao.setAutorId(admin);
        decisao.setDecididoEm(DEZ_E_MEIA);
        decisao.setNome("Coletivo Travessia");
        decisao.setDescricao("Oficinas gratuitas de leitura e escrita.");
        decisao.setCidade("Recife");
        decisao.setUf(Uf.PE);
        decisao.setLink("https://coletivotravessia.example");

        decisaoOrganizacaoRepository.save(decisao);

        DecisaoOrganizacao lida = emUmaTransacao(() -> {
            List<DecisaoOrganizacao> decisoes = decisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(organizacaoId);
            assertThat(decisoes).hasSize(1);
            DecisaoOrganizacao unica = decisoes.get(0);
            assertThat(unica.getConferencias())
                    .containsExactlyInAnyOrder(ConferenciaAprovacao.SITE_OU_REDE_SOCIAL, ConferenciaAprovacao.CONTATO);
            return unica;
        });
        assertThat(lida.getDecisao()).isEqualTo(StatusOrganizacao.APROVADA);
        assertThat(lida.getObservacao()).isEqualTo("Site e telefone conferidos com a coordenadora.");
        assertThat(lida.getMotivo()).isNull();
        assertThat(lida.getAutorId()).isEqualTo(admin);
        assertThat(lida.getDecididoEm()).isEqualTo(DEZ_E_MEIA);
        assertThat(lida.getNome()).isEqualTo("Coletivo Travessia");
        assertThat(lida.getDescricao()).isEqualTo("Oficinas gratuitas de leitura e escrita.");
        assertThat(lida.getCidade()).isEqualTo("Recife");
        assertThat(lida.getUf()).isEqualTo(Uf.PE);
        assertThat(lida.getLink()).isEqualTo("https://coletivotravessia.example");
        // uma linha por conferência, com a enumeração gravada como texto
        assertThat(jdbc.queryForList("SELECT conferencia FROM decisao_conferencia ORDER BY conferencia", String.class))
                .containsExactly("CONTATO", "SITE_OU_REDE_SOCIAL");
    }

    @Test
    @DisplayName("RF-08 / CA-17: as decisões de uma organização vêm da mais recente à mais antiga, e o id desempata")
    void findByOrganizacaoIdOrderByDecididoEmDescIdDesc_deveOrdenarPorDataEDesempatarPeloId() {
        long organizacaoId = inserirOrganizacao("maria@exemplo.com", "Coletivo Travessia");
        long outra = inserirOrganizacao("joao@exemplo.com", "Associação Nova Aurora");
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");
        inserirRejeicao(organizacaoId, admin, "segunda, gravada antes no mesmo minuto", DEZ_E_MEIA);
        inserirRejeicao(organizacaoId, admin, "terceira, gravada depois no mesmo minuto", DEZ_E_MEIA);
        // a mais antiga tem o maior id: a data vem antes do id na ordem
        inserirRejeicao(organizacaoId, admin, "primeira, a mais antiga", DEZ_HORAS);
        inserirRejeicao(outra, admin, "de outra organização", DEZ_E_MEIA.plusHours(1));

        List<DecisaoOrganizacao> decisoes = emUmaTransacao(
                () -> decisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(organizacaoId));

        assertThat(decisoes).extracting(DecisaoOrganizacao::getMotivo).containsExactly(
                "terceira, gravada depois no mesmo minuto", "segunda, gravada antes no mesmo minuto", "primeira, a mais antiga");
    }

    @Test
    @DisplayName("RF-08 / CA-25: buscarUltimasPorOrganizacao devolve só a decisão mais recente de cada organização, com o id desempatando, e nada para a que não tem decisão")
    void buscarUltimasPorOrganizacao_deveDevolverAMaisRecenteDeCadaUma() {
        long comEmpate = inserirOrganizacao("a@exemplo.com", "Coletivo Travessia");
        long comUma = inserirOrganizacao("b@exemplo.com", "Associação Nova Aurora");
        long semDecisao = inserirOrganizacao("c@exemplo.com", "Rede Ponte Aberta");
        long foraDaPagina = inserirOrganizacao("d@exemplo.com", "Grupo Mulheres em Rede");
        long admin = inserirUsuario("carla.admin@exemplo.com", "ADMIN");
        inserirRejeicao(comEmpate, admin, "empate, gravada antes", DEZ_E_MEIA);
        inserirRejeicao(comEmpate, admin, "empate, gravada depois", DEZ_E_MEIA);
        inserirRejeicao(comEmpate, admin, "a mais antiga", DEZ_HORAS);
        inserirRejeicao(comUma, admin, "a única", DEZ_HORAS);
        inserirRejeicao(foraDaPagina, admin, "fora da página", DEZ_E_MEIA);

        List<DecisaoOrganizacao> ultimas = decisaoOrganizacaoRepository
                .buscarUltimasPorOrganizacao(List.of(comEmpate, comUma, semDecisao));

        assertThat(ultimas).extracting(DecisaoOrganizacao::getMotivo)
                .containsExactlyInAnyOrder("empate, gravada depois", "a única");
    }
}
