package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.AcaoCategoria;
import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.DecisaoCategoria;

/** O histórico das categorias no MySQL real, schema tsugira_test (UC-28, UC-29, UC-30; RS-49). */
class DecisaoCategoriaRepositoryTest extends TesteDeIntegracao {

    private static final LocalDateTime DEZ_E_MEIA = LocalDateTime.of(2026, 12, 1, 10, 30);

    @Autowired
    private DecisaoCategoriaRepository decisaoCategoriaRepository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    private long inserirAdmin() {
        jdbc.update("INSERT INTO usuario (nome, email, senha, data_nascimento, perfil, ativo, criado_em) "
                + "VALUES ('Carla Mendes', 'carla.admin@exemplo.com', ?, NULL, 'ADMIN', true, NOW())", "x".repeat(60));
        return jdbc.queryForObject("SELECT id FROM usuario WHERE email = 'carla.admin@exemplo.com'", Long.class);
    }

    /** Os campos da entidade são os de classes.md; entram por reflexão, sem supor construtor nem setters. */
    private static DecisaoCategoria registro(Long categoriaId, AcaoCategoria acao, String nomeAnterior, String nomeNovo,
            String motivo, Long autorId, LocalDateTime decididoEm) {
        DecisaoCategoria registro = new DecisaoCategoria();
        ReflectionTestUtils.setField(registro, "categoriaId", categoriaId);
        ReflectionTestUtils.setField(registro, "acao", acao);
        ReflectionTestUtils.setField(registro, "nomeAnterior", nomeAnterior);
        ReflectionTestUtils.setField(registro, "nomeNovo", nomeNovo);
        ReflectionTestUtils.setField(registro, "motivo", motivo);
        ReflectionTestUtils.setField(registro, "autorId", autorId);
        ReflectionTestUtils.setField(registro, "decididoEm", decididoEm);
        return registro;
    }

    private List<Map<String, Object>> registrosNoBanco(long categoriaId) {
        return jdbc.queryForList("SELECT categoria_id, acao, nome_anterior, nome_novo, motivo, autor_id, decidido_em "
                + "FROM decisao_categoria WHERE categoria_id = ? ORDER BY id", categoriaId);
    }

    @Test
    @DisplayName("RS-49: os registros continuam guardados depois que a categoria é apagada")
    void registros_devemContinuar_depoisDeApagarACategoria() {
        long admin = inserirAdmin();
        Categoria categoria = new Categoria();
        ReflectionTestUtils.setField(categoria, "nome", "Educação financeira");
        ReflectionTestUtils.setField(categoria, "chave", "educacaofinanceira");
        categoria = categoriaRepository.saveAndFlush(categoria);
        Long id = (Long) ReflectionTestUtils.getField(categoria, "id");
        decisaoCategoriaRepository.save(registro(id, AcaoCategoria.CRIADA, null, "Educação financeira", null, admin, DEZ_E_MEIA));
        ReflectionTestUtils.setField(categoria, "nome", "Finanças pessoais");
        ReflectionTestUtils.setField(categoria, "chave", "financaspessoais");
        categoria = categoriaRepository.saveAndFlush(categoria);
        decisaoCategoriaRepository.save(registro(id, AcaoCategoria.RENOMEADA, "Educação financeira", "Finanças pessoais",
                "Nome mais claro para quem procura.", admin, DEZ_E_MEIA.plusMinutes(5)));
        List<Map<String, Object>> antes = registrosNoBanco(id);

        categoriaRepository.delete(categoria);
        decisaoCategoriaRepository.save(registro(id, AcaoCategoria.REMOVIDA, "Finanças pessoais", null,
                "Tema já coberto por Empreendedorismo.", admin, DEZ_E_MEIA.plusMinutes(10)));

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM categoria WHERE id = ?", Long.class, id)).isZero();
        List<Map<String, Object>> depois = registrosNoBanco(id);
        assertThat(depois).hasSize(3);
        assertThat(depois.subList(0, 2)).isEqualTo(antes);
        assertThat(depois).extracting(linha -> ((Number) linha.get("categoria_id")).longValue()).containsOnly(id);
        // a ação é gravada como texto
        assertThat(depois).extracting(linha -> linha.get("acao")).containsExactly("CRIADA", "RENOMEADA", "REMOVIDA");
        assertThat(depois).extracting(linha -> linha.get("nome_anterior"))
                .containsExactly(null, "Educação financeira", "Finanças pessoais");
        assertThat(depois).extracting(linha -> linha.get("nome_novo"))
                .containsExactly("Educação financeira", "Finanças pessoais", null);
        assertThat(depois).extracting(linha -> linha.get("motivo"))
                .containsExactly(null, "Nome mais claro para quem procura.", "Tema já coberto por Empreendedorismo.");
        assertThat(depois).extracting(linha -> ((Number) linha.get("autor_id")).longValue()).containsOnly(admin);
        assertThat(depois).extracting(linha -> linha.get("decidido_em"))
                .containsExactly(DEZ_E_MEIA, DEZ_E_MEIA.plusMinutes(5), DEZ_E_MEIA.plusMinutes(10));
    }
}
