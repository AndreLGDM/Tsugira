package br.com.tsugira.dto;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.TreeSet;

import br.com.tsugira.model.ConferenciaAprovacao;
import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;

/** Um registro do histórico: do autor, só o nome; sem id e sem dado do responsável (RS-22). */
public record DecisaoResponse(StatusOrganizacao decisao, LocalDateTime decididoEm, String autorNome,
        Set<ConferenciaAprovacao> conferencias, String observacao, String motivo, String nome, String descricao,
        String cidade, Uf uf, String link) {

    public static DecisaoResponse de(DecisaoOrganizacao decisao, String autorNome) {
        // cópia ordenada: o conjunto da entidade é preguiçoso e a serialização acontece fora da transação
        return new DecisaoResponse(decisao.getDecisao(), decisao.getDecididoEm(), autorNome,
                new TreeSet<>(decisao.getConferencias()), decisao.getObservacao(), decisao.getMotivo(),
                decisao.getNome(), decisao.getDescricao(), decisao.getCidade(), decisao.getUf(), decisao.getLink());
    }
}
