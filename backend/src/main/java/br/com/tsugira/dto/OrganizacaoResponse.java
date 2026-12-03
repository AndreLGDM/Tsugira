package br.com.tsugira.dto;

import java.time.LocalDateTime;

import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;

/** Só dados da organização, nunca os do responsável (RS-22). */
public record OrganizacaoResponse(Long id, String nome, String descricao, String cidade, Uf uf, String link,
        StatusOrganizacao status, String motivoRejeicao, LocalDateTime criadoEm, LocalDateTime editadoEm,
        UltimaDecisaoResponse ultimaDecisao) {

    public static OrganizacaoResponse de(Organizacao organizacao) {
        return de(organizacao, null);
    }

    /** A última decisão só entra no que o ADMIN lê para analisar (lista e análise); sem ela, é nula. */
    public static OrganizacaoResponse de(Organizacao organizacao, DecisaoOrganizacao ultimaDecisao) {
        return new OrganizacaoResponse(organizacao.getId(), organizacao.getNome(), organizacao.getDescricao(),
                organizacao.getCidade(), organizacao.getUf(), organizacao.getLink(), organizacao.getStatus(),
                organizacao.getMotivoRejeicao(), organizacao.getCriadoEm(), organizacao.getEditadoEm(),
                ultimaDecisao == null ? null : UltimaDecisaoResponse.de(ultimaDecisao));
    }
}
