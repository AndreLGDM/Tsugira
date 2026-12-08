package br.com.tsugira.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.tsugira.model.Modalidade;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.Uf;

/** Sem chave do título, sem removida e sem o responsável da organização (RS-22). */
public record OportunidadeResponse(Long id, String titulo, String resumo, String organizacaoNome, String categoriaNome,
        PublicoPrioritario publicoPrioritario, Modalidade modalidade, String cidade, Uf uf, String local,
        LocalDateTime inicio, LocalDate prazo, int vagas, boolean aberta, boolean demonstracao) {

    public static OportunidadeResponse de(Oportunidade o, LocalDate hoje, boolean demonstracao) {
        return new OportunidadeResponse(o.getId(), o.getTitulo(), o.resumoDaDescricao(), o.getOrganizacao().getNome(), o.getCategoria().getNome(),
                o.getPublicoPrioritario(), o.getModalidade(), o.getCidade(), o.getUf(), o.getLocal(), o.getInicio(),
                o.getPrazo(), o.getVagas(), o.estaAberta(hoje), demonstracao);
    }
}
