package br.com.ponte.dto;

import br.com.ponte.model.Perfil;
import br.com.ponte.model.Usuario;

public record UsuarioResumoResponse(Long id, String nome, String email, Perfil perfil, boolean ativo) {

    public static UsuarioResumoResponse de(Usuario usuario) {
        return new UsuarioResumoResponse(usuario.getId(), usuario.getNome(), usuario.getEmail(),
                usuario.getPerfil(), usuario.isAtivo());
    }
}
