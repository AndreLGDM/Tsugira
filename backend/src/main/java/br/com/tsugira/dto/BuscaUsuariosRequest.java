package br.com.tsugira.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// todos opcionais; o @Pattern aceita nulo. A busca só tem o teto aqui: o mínimo de 2 depois de aparada é do service (RS-16)
public record BuscaUsuariosRequest(
        @Pattern(regexp = "ATIVAS|DESATIVADAS|TODAS", message = "Escolha uma das opções da lista.")
        String situacao,

        @Pattern(regexp = "CIDADAO|ORGANIZACAO|ADMIN", message = "Escolha uma das opções da lista.")
        String perfil,

        @Size(max = 254, message = "A busca deve ter de 2 a 254 caracteres.")
        String busca) {
}
