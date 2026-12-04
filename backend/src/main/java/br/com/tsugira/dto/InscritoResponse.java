package br.com.tsugira.dto;

import java.time.LocalDateTime;

import br.com.tsugira.model.Inscricao;
import br.com.tsugira.model.StatusInscricao;

/** O que a organização vê de quem se inscreveu: nunca data de nascimento nem senha (RS-22). */
public record InscritoResponse(Long id, String nome, String email, String mensagem, StatusInscricao status,
        LocalDateTime criadoEm) {

    public static InscritoResponse de(Inscricao i) {
        return new InscritoResponse(i.getId(), i.getUsuario().getNome(), i.getUsuario().getEmail(), i.getMensagem(),
                i.getStatus(), i.getCriadoEm());
    }
}
