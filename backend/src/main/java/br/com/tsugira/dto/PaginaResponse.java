package br.com.tsugira.dto;

import java.util.List;

import org.springframework.data.domain.Page;

/** Formato único das listagens: não depende da forma como o Spring serializa Page. */
public record PaginaResponse<T>(List<T> conteudo, int pagina, int tamanho, long totalElementos, int totalPaginas) {

    public static <T> PaginaResponse<T> de(Page<T> page) {
        return new PaginaResponse<>(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages());
    }
}
