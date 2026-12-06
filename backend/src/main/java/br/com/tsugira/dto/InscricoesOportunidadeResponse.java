package br.com.tsugira.dto;

import org.springframework.data.domain.Page;

import br.com.tsugira.model.Oportunidade;

public record InscricoesOportunidadeResponse(int vagas, long vagasPreenchidas, PaginaResponse<InscritoResponse> inscricoes,
        boolean cidadeForaDaLista) {

    public static InscricoesOportunidadeResponse de(Oportunidade oportunidade, long vagasPreenchidas,
            Page<InscritoResponse> inscricoes) {
        return new InscricoesOportunidadeResponse(oportunidade.getVagas(), vagasPreenchidas, PaginaResponse.de(inscricoes),
                oportunidade.cidadeForaDaLista());
    }
}
