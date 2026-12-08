package br.com.tsugira.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.tsugira.model.DecisaoOportunidade;
import br.com.tsugira.model.Modalidade;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.Uf;

/** Só a remoção feita pelo ADMIN chega aqui, com data e motivo, sem o autor (RS-22, RS-50). */
public record MinhaOportunidadeResponse(Long id, String titulo, String resumo, String organizacaoNome, String categoriaNome,
        PublicoPrioritario publicoPrioritario, Modalidade modalidade, String cidade, Uf uf, String local,
        LocalDateTime inicio, LocalDate prazo, int vagas, boolean aberta, LocalDateTime removidaPeloAdminEm,
        String motivoRemocao, boolean cidadeForaDaLista) {

    public static MinhaOportunidadeResponse de(Oportunidade o, LocalDate hoje, DecisaoOportunidade remocaoPeloAdmin) {
        return new MinhaOportunidadeResponse(o.getId(), o.getTitulo(), o.resumoDaDescricao(), o.getOrganizacao().getNome(),
                o.getCategoria().getNome(), o.getPublicoPrioritario(), o.getModalidade(), o.getCidade(), o.getUf(),
                o.getLocal(), o.getInicio(), o.getPrazo(), o.getVagas(), o.estaAberta(hoje),
                remocaoPeloAdmin == null ? null : remocaoPeloAdmin.getDecididoEm(),
                remocaoPeloAdmin == null ? null : remocaoPeloAdmin.getMotivo(), o.cidadeForaDaLista());
    }
}
