package br.com.tsugira.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.tsugira.model.Modalidade;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.Uf;

/** Sem chave do título, sem removida e sem o responsável da organização (RS-22). O selo é só a data, nunca o CNPJ (RS-52). */
public record OportunidadeDetalheResponse(Long id, String titulo, String descricao, String link, String organizacaoNome,
        String organizacaoDescricao, Long categoriaId, String categoriaNome, PublicoPrioritario publicoPrioritario,
        Modalidade modalidade, String cidade, Uf uf, String local, LocalDateTime inicio, LocalDate prazo, int vagas,
        boolean aberta, LocalDateTime criadaEm, LocalDateTime editadaEm, LocalDate cnpjConferidoEm, boolean demonstracao) {

    public static OportunidadeDetalheResponse de(Oportunidade o, LocalDate hoje, LocalDate cnpjConferidoEm,
            boolean demonstracao) {
        return new OportunidadeDetalheResponse(o.getId(), o.getTitulo(), o.getDescricao(), o.getLink(),
                o.getOrganizacao().getNome(), o.getOrganizacao().getDescricao(), o.getCategoria().getId(),
                o.getCategoria().getNome(), o.getPublicoPrioritario(), o.getModalidade(), o.getCidade(), o.getUf(),
                o.getLocal(), o.getInicio(), o.getPrazo(), o.getVagas(), o.estaAberta(hoje), o.getCriadaEm(),
                o.getEditadaEm(), cnpjConferidoEm, demonstracao);
    }
}
