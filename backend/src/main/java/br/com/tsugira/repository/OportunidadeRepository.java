package br.com.tsugira.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.Oportunidade;

public interface OportunidadeRepository extends JpaRepository<Oportunidade, Long> {

    // conta a oportunidade removida também: a remoção é só uma marca (ADR-014)
    boolean existsByCategoriaId(Long categoriaId);
}
