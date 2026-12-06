package br.com.tsugira.dto;

import java.time.LocalDateTime;

import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.StatusOrganizacao;
import br.com.tsugira.model.Uf;

/** Só dados da organização, nunca os do responsável (RS-22). O CNPJ só vai ao ADMIN e à própria organização (RS-52). */
public record OrganizacaoResponse(Long id, String nome, String descricao, String cidade, Uf uf, String link, String cnpj,
        StatusOrganizacao status, String motivoRejeicao, LocalDateTime criadoEm, LocalDateTime editadoEm,
        LocalDateTime contaExcluidaEm, UltimaDecisaoResponse ultimaDecisao, boolean cidadeForaDaLista) {

    public static OrganizacaoResponse de(Organizacao organizacao) {
        return de(organizacao, null);
    }

    /** A última decisão só entra no que o ADMIN lê para analisar (lista e análise); sem ela, é nula. */
    public static OrganizacaoResponse de(Organizacao organizacao, DecisaoOrganizacao ultimaDecisao) {
        return new OrganizacaoResponse(organizacao.getId(), organizacao.getNome(), organizacao.getDescricao(),
                organizacao.getCidade(), organizacao.getUf(), organizacao.getLink(), organizacao.getCnpj(), organizacao.getStatus(),
                organizacao.getMotivoRejeicao(), organizacao.getCriadoEm(), organizacao.getEditadoEm(),
                organizacao.getContaExcluidaEm(), ultimaDecisao == null ? null : UltimaDecisaoResponse.de(ultimaDecisao), organizacao.cidadeForaDaLista());
    }

    /** A rota do cadastro é pública: ela não devolve o número (UC-02, RS-52). */
    public OrganizacaoResponse semCnpj() {
        return new OrganizacaoResponse(id, nome, descricao, cidade, uf, link, null, status, motivoRejeicao, criadoEm,
                editadoEm, contaExcluidaEm, ultimaDecisao, cidadeForaDaLista);
    }
}
