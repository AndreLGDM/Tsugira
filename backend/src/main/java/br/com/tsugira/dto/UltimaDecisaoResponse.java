package br.com.tsugira.dto;

import java.time.LocalDateTime;

import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.StatusOrganizacao;

/** Sem conferências, observação nem autor: esses só saem no histórico (RS-15). */
public record UltimaDecisaoResponse(StatusOrganizacao decisao, LocalDateTime decididoEm, String motivo) {

    public static UltimaDecisaoResponse de(DecisaoOrganizacao decisao) {
        return new UltimaDecisaoResponse(decisao.getDecisao(), decisao.getDecididoEm(), decisao.getMotivo());
    }
}
