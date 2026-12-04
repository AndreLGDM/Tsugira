package br.com.tsugira.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.tsugira.model.Modalidade;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.Uf;
import br.com.tsugira.validation.LinkValido;
import br.com.tsugira.validation.ValorDeEnum;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Só o valor bruto: os tetos de tamanho são o limite do que o servidor aceita normalizar; vazio, mínimo e letra são
 * conferidos no service, depois da normalização (RS-16). Dono, status e datas de controle não existem aqui (RS-12).
 */
public record OportunidadeRequest(
        @NotNull(message = "Informe o título.")
        @Size(max = 200, message = "O título deve ter de 5 a 120 caracteres.")
        String titulo,

        @NotNull(message = "Informe a descrição.")
        @Size(max = 2000, message = "A descrição deve ter de 20 a 2000 caracteres.")
        String descricao,

        @NotNull(message = "Escolha a categoria.")
        Long categoriaId,

        @ValorDeEnum(value = PublicoPrioritario.class, message = "Escolha o público prioritário.")
        String publicoPrioritario,

        @ValorDeEnum(value = Modalidade.class, message = "Escolha a modalidade.")
        String modalidade,

        @NotNull(message = "Informe a cidade.")
        @Size(max = 200, message = "A cidade deve ter de 2 a 80 caracteres.")
        String cidade,

        @ValorDeEnum(value = Uf.class, message = "Escolha o estado.")
        String uf,

        @Size(max = 400, message = "O endereço deve ter de 5 a 200 caracteres.")
        String local,

        @NotNull(message = "Informe a data e o horário de início.")
        LocalDateTime inicio,

        @NotNull(message = "Informe o prazo de inscrição.")
        LocalDate prazo,

        @NotNull(message = "Informe o número de vagas.")
        @Min(value = 1, message = "O número de vagas deve ser de 1 a 9999.")
        @Max(value = 9999, message = "O número de vagas deve ser de 1 a 9999.")
        Integer vagas,

        @LinkValido
        String link) {
}
