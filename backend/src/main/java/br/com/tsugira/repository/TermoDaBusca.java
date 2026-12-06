package br.com.tsugira.repository;

import java.util.Set;

import br.com.tsugira.model.PublicoPrioritario;

/** Um termo da busca ampliada: a palavra ou expressão digitada e os públicos e categorias que o dicionário de sinônimos liga a ela. */
public record TermoDaBusca(String palavra, Set<PublicoPrioritario> publicos, Set<Long> categoriaIds) {
}
