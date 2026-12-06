package br.com.tsugira.repository;

import java.util.Set;

import br.com.tsugira.model.PublicoPrioritario;

/** Esqueleto do contrato da busca ampliada (classes.md); o comportamento vem no passo verde. */
public record TermoDaBusca(String palavra, Set<PublicoPrioritario> publicos, Set<Long> categoriaIds) {
}
