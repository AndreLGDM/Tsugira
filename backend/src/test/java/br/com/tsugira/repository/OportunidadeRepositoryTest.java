package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;

import br.com.tsugira.TesteDeIntegracao;

/** A conferência de categoria em uso no MySQL real, schema tsugira_test (UC-30; RF-09 / CA-7, ADR-014). */
class OportunidadeRepositoryTest extends TesteDeIntegracao {

    @Autowired
    private OportunidadeRepository oportunidadeRepository;

    private long inserirCategoria(String nome, String chave) {
        jdbc.update("INSERT INTO categoria (nome, chave) VALUES (?, ?)", nome, chave);
        return jdbc.queryForObject("SELECT id FROM categoria WHERE nome = ?", Long.class, nome);
    }

    /** Oportunidade gravada direto no banco, com as colunas obrigatórias da V1 (a API dela é da fatia 4). */
    private void inserirOportunidade(long categoriaId, boolean removida) {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Maria Souza', 'maria@exemplo.com', ?, '1990-05-10', 'ORGANIZACAO', true, NOW())", "x".repeat(60));
        jdbc.update("INSERT INTO organizacao (usuario_id, nome, descricao, cidade, uf, link, status, motivo_rejeicao, criado_em) "
                + "SELECT id, 'Coletivo Travessia', 'Oficinas gratuitas de leitura e escrita.', 'Recife', 'PE', NULL, 'APROVADA', "
                + "NULL, NOW() FROM usuario WHERE email = 'maria@exemplo.com'");
        jdbc.update("INSERT INTO oportunidade (organizacao_id, categoria_id, titulo, descricao, publico_prioritario, modalidade, "
                + "cidade, uf, prazo, vagas, link, removida, inicio, criada_em, chave_titulo) SELECT MAX(id), ?, 'Oficina de currículo', "
                + "'Oficina gratuita para montar o primeiro currículo.', 'MULHERES', 'PRESENCIAL', 'Recife', 'PE', "
                + "'2027-03-01', 20, NULL, ?, '2027-03-01 09:00:00', NOW(), 'oficinadecurriculo' FROM organizacao", categoriaId, removida);
    }

    @ParameterizedTest(name = "oportunidade removida: {0}")
    @ValueSource(booleans = {false, true})
    @DisplayName("RF-09 / CA-7: a categoria está em uso com qualquer oportunidade vinculada, mesmo removida (ADR-014)")
    void existsByCategoriaId_deveSerVerdadeiro_comOportunidadeVinculada(boolean removida) {
        long categoria = inserirCategoria("Educação financeira", "educacaofinanceira");
        inserirOportunidade(categoria, removida);

        assertThat(oportunidadeRepository.existsByCategoriaId(categoria)).isTrue();
    }

    @Test
    @DisplayName("RF-09 / CA-6: a categoria sem oportunidades não está em uso, mesmo com oportunidade em outra categoria")
    void existsByCategoriaId_deveSerFalso_semOportunidadeVinculada() {
        long semUso = inserirCategoria("Educação financeira", "educacaofinanceira");
        inserirOportunidade(inserirCategoria("Finanças pessoais", "financaspessoais"), false);

        assertThat(oportunidadeRepository.existsByCategoriaId(semUso)).isFalse();
    }
}
