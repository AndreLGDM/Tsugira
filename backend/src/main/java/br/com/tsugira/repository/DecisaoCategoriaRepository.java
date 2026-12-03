package br.com.tsugira.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.DecisaoCategoria;

/** Só inserção, pelo save herdado: o histórico nunca é lido, alterado nem apagado (RS-49). */
public interface DecisaoCategoriaRepository extends JpaRepository<DecisaoCategoria, Long> {
}
