package br.com.tsugira.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.Categoria;

// quem ignora maiúsculas e acentos nas consultas é o agrupamento da coluna nome (RS-16)
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    List<Categoria> findAllByOrderByNomeAsc();

    boolean existsByNomeIgnoreCase(String nome);

    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
