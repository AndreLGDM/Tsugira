package br.com.tsugira.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.DecisaoOrganizacao;

public interface DecisaoOrganizacaoRepository extends JpaRepository<DecisaoOrganizacao, Long> {
}
