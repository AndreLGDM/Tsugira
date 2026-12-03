package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.TesteDeIntegracao;
import br.com.tsugira.model.Categoria;

/** Consultas e unicidade das categorias no MySQL real, schema tsugira_test (UC-09, UC-28, UC-29; RS-16). */
class CategoriaRepositoryTest extends TesteDeIntegracao {

    @Autowired
    private CategoriaRepository categoriaRepository;

    /** A entidade só tem id e nome (classes.md); o nome entra por reflexão, como o id nos testes de service. */
    private static Categoria novaCategoria(String nome) {
        Categoria categoria = new Categoria();
        ReflectionTestUtils.setField(categoria, "nome", nome);
        return categoria;
    }

    private long idDe(String nome) {
        return jdbc.queryForObject("SELECT id FROM categoria WHERE nome = ?", Long.class, nome);
    }

    @Test
    @DisplayName("RF-09 / CA-4: a lista vem em ordem alfabética, com acento na ordem do agrupamento da coluna")
    void findAllByOrderByNomeAsc_deveDevolverEmOrdemAlfabetica() {
        jdbc.update("INSERT INTO categoria (nome) VALUES ('Artesanato'), ('Educação financeira')");

        assertThat(categoriaRepository.findAllByOrderByNomeAsc())
                .extracting(categoria -> ReflectionTestUtils.getField(categoria, "nome"))
                .containsExactly("Artesanato", "Documentação e cidadania", "Educação financeira", "Empreendedorismo",
                        "Emprego e renda", "Inclusão digital", "Orientação jurídica", "Qualificação profissional");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"INCLUSÃO DIGITAL", "Inclusao digital", "Inclusão digital"})
    @DisplayName("RS-16: o banco recusa nome de categoria repetido, com outra caixa, sem acento ou com o acento em forma decomposta")
    void saveAndFlush_deveFalhar_quandoNomeRepetidoPeloAgrupamento(String nome) {
        long categorias = jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class);

        assertThrows(DataIntegrityViolationException.class, () -> categoriaRepository.saveAndFlush(novaCategoria(nome)));

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class)).isEqualTo(categorias);
    }

    @Test
    @DisplayName("RF-09 / CA-2, CA-14: a consulta de nome repetido ignora maiúsculas e acentos")
    void existsByNomeIgnoreCase_deveIgnorarMaiusculasEAcentos() {
        assertThat(categoriaRepository.existsByNomeIgnoreCase("inclusão digital")).isTrue();
        assertThat(categoriaRepository.existsByNomeIgnoreCase("INCLUSAO DIGITAL")).isTrue();
        assertThat(categoriaRepository.existsByNomeIgnoreCase("Educação financeira")).isFalse();
    }

    @Test
    @DisplayName("RF-09 / CA-18: a consulta de nome repetido ao renomear não compara a categoria com ela mesma")
    void existsByNomeIgnoreCaseAndIdNot_deveExcluirAPropriaCategoria() {
        long inclusao = idDe("Inclusão digital");
        long empreendedorismo = idDe("Empreendedorismo");

        assertThat(categoriaRepository.existsByNomeIgnoreCaseAndIdNot("inclusão digital", inclusao)).isFalse();
        assertThat(categoriaRepository.existsByNomeIgnoreCaseAndIdNot("inclusão digital", empreendedorismo)).isTrue();
    }
}
