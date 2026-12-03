package br.com.tsugira.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// só o valor bruto: a normalização e o resto das conferências do nome são do service (RS-16)
public record CategoriaRequest(
        @NotNull(message = "Informe o nome da categoria.")
        @Size(max = 200, message = "O nome deve ter de 3 a 60 caracteres.")
        String nome) {
}
