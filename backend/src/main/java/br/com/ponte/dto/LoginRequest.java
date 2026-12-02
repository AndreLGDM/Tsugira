package br.com.ponte.dto;

// sem validação de propósito: qualquer entrada ruim recebe o 401 genérico (RS-03, RS-16)
public record LoginRequest(String email, String senha) {
}
