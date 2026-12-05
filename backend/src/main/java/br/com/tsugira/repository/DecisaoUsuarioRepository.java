package br.com.tsugira.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.DecisaoUsuario;

/** Só inserção, pelo save herdado: o histórico nunca é lido, alterado nem apagado (RS-51). */
public interface DecisaoUsuarioRepository extends JpaRepository<DecisaoUsuario, Long> {
}
