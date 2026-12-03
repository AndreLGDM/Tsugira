package br.com.tsugira.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;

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

    /** Nome e chave entram por reflexão, como o id nos testes de service (classes.md). */
    private static Categoria novaCategoria(String nome, String chave) {
        Categoria categoria = new Categoria();
        ReflectionTestUtils.setField(categoria, "nome", nome);
        ReflectionTestUtils.setField(categoria, "chave", chave);
        return categoria;
    }

    private long contarCategorias() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM categoria", Long.class);
    }

    private long idDe(String nome) {
        return jdbc.queryForObject("SELECT id FROM categoria WHERE nome = ?", Long.class, nome);
    }

    @Test
    @DisplayName("RF-09 / CA-4: a lista vem em ordem alfabética, com acento na ordem do agrupamento da coluna")
    void findAllByOrderByNomeAsc_deveDevolverEmOrdemAlfabetica() {
        jdbc.update("INSERT INTO categoria (nome, chave) VALUES ('Artesanato', 'artesanato'), "
                + "('Educação financeira', 'educacaofinanceira')");

        assertThat(categoriaRepository.findAllByOrderByNomeAsc())
                .extracting(categoria -> ReflectionTestUtils.getField(categoria, "nome"))
                .containsExactly("Artesanato", "Documentação e cidadania", "Educação financeira", "Empreendedorismo",
                        "Emprego e renda", "Inclusão digital", "Orientação jurídica", "Qualificação profissional");
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"INCLUSÃO DIGITAL", "Inclusao digital", "Inclusão digital"})
    @DisplayName("RS-16: o banco recusa nome de categoria repetido, com outra caixa, sem acento ou com o acento em forma decomposta")
    void saveAndFlush_deveFalhar_quandoNomeRepetidoPeloAgrupamento(String nome) {
        long categorias = contarCategorias();

        // chave livre de propósito: quem recusa é a segunda barreira, uk_categoria_nome
        DataIntegrityViolationException erro = assertThrows(DataIntegrityViolationException.class,
                () -> categoriaRepository.saveAndFlush(novaCategoria(nome, "chavelivreparaotestedonome")));

        assertThat(erro.getMostSpecificCause().getMessage()).contains("uk_categoria_nome");
        assertThat(contarCategorias()).isEqualTo(categorias);
    }

    @Test
    @DisplayName("RF-09 / CA-19: a consulta pela chave devolve a categoria, ou vazio")
    void findByChave_deveDevolverACategoria_ouVazio() {
        Optional<Categoria> inclusao = categoriaRepository.findByChave("inclusaodigital");

        assertThat(inclusao).isPresent();
        assertThat(ReflectionTestUtils.getField(inclusao.get(), "id")).isEqualTo(idDe("Inclusão digital"));
        assertThat(ReflectionTestUtils.getField(inclusao.get(), "nome")).isEqualTo("Inclusão digital");
        assertThat(categoriaRepository.findByChave("educacaofinanceira")).isEmpty();
    }

    @Test
    @DisplayName("RF-09 / CA-19, CA-16: o banco recusa duas categorias com a mesma chave")
    void saveAndFlush_deveFalhar_quandoChaveRepetida() {
        long categorias = contarCategorias();

        // nome diferente para o agrupamento da coluna: quem recusa é uk_categoria_chave
        DataIntegrityViolationException erro = assertThrows(DataIntegrityViolationException.class,
                () -> categoriaRepository.saveAndFlush(novaCategoria("Inclusao-Digital 2", "inclusaodigital")));

        assertThat(erro.getMostSpecificCause().getMessage()).contains("uk_categoria_chave");
        assertThat(contarCategorias()).isEqualTo(categorias);
    }
}
