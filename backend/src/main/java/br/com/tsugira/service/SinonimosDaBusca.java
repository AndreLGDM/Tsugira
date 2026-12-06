package br.com.tsugira.service;

import java.util.List;

import org.springframework.stereotype.Component;

import br.com.tsugira.model.Categoria;
import br.com.tsugira.repository.TermoDaBusca;

/** Esqueleto do contrato da busca ampliada (classes.md); o comportamento vem no passo verde. */
@Component
public class SinonimosDaBusca {

    public List<TermoDaBusca> termos(String texto, List<Categoria> categorias) {
        throw new UnsupportedOperationException("vermelho");
    }
}
