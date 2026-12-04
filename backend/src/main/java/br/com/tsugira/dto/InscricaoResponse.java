package br.com.tsugira.dto;

import java.time.LocalDateTime;

import br.com.tsugira.model.Inscricao;
import br.com.tsugira.model.Modalidade;
import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.StatusInscricao;

/** Com a oportunidade indisponível, onde e quando ir não saem (RS-14). */
public record InscricaoResponse(Long id, Long oportunidadeId, String oportunidadeTitulo, String organizacaoNome,
        String mensagem, StatusInscricao status, LocalDateTime criadoEm, boolean oportunidadeDisponivel,
        LocalDateTime oportunidadeInicio, String oportunidadeLocal, Modalidade oportunidadeModalidade,
        LocalDateTime oportunidadeEditadaEm) {

    public static InscricaoResponse de(Inscricao i) {
        Oportunidade o = i.getOportunidade();
        boolean disponivel = o.estaDisponivel();
        return new InscricaoResponse(i.getId(), o.getId(), o.getTitulo(), o.getOrganizacao().getNome(), i.getMensagem(),
                i.getStatus(), i.getCriadoEm(), disponivel, disponivel ? o.getInicio() : null,
                disponivel ? o.getLocal() : null, disponivel ? o.getModalidade() : null,
                disponivel ? o.getEditadaEm() : null);
    }
}
