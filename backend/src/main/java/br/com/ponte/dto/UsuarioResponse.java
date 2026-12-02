package br.com.ponte.dto;

import java.time.LocalDate;

import br.com.ponte.model.Perfil;
import br.com.ponte.model.Usuario;

public record UsuarioResponse(Long id, String nome, String email, LocalDate dataNascimento, Perfil perfil) {

    public static UsuarioResponse de(Usuario usuario) {
        return new UsuarioResponse(usuario.getId(), usuario.getNome(), usuario.getEmail(),
                usuario.getDataNascimento(), usuario.getPerfil());
    }
}
