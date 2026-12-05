package br.com.tsugira.dto;

import java.util.List;

import br.com.tsugira.model.DecisaoOrganizacao;
import br.com.tsugira.model.Organizacao;

/** Só o ADMIN a recebe: é o único DTO de saída com o e-mail do responsável, e nenhum outro dado dele (RS-22, RS-48). */
public record AnaliseOrganizacaoResponse(OrganizacaoResponse organizacao, Long versao, String emailResponsavel,
        List<NomeRepetidoResponse> nomesRepetidos, List<NomeRepetidoResponse> cnpjsRepetidos) {

    public static AnaliseOrganizacaoResponse de(Organizacao organizacao, DecisaoOrganizacao ultimaDecisao,
            List<Organizacao> repetidas, List<Organizacao> comCnpjRepetido) {
        return new AnaliseOrganizacaoResponse(OrganizacaoResponse.de(organizacao, ultimaDecisao),
                organizacao.getVersao(), organizacao.getUsuario().getEmail(),
                repetidas.stream().map(NomeRepetidoResponse::de).toList(),
                comCnpjRepetido.stream().map(NomeRepetidoResponse::de).toList());
    }
}
