package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.StatusInscricao;

/** A contagem de inscrições usada na edição da oportunidade, no MySQL real, schema tsugira_test (UC-17; RF-13 / CA-4). */
class InscricaoRepositoryTest extends TesteDeIntegracao {

    @Autowired
    private InscricaoRepository inscricaoRepository;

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
}
