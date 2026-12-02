package br.com.tsugira.dto;

import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;

public record UsuarioResumoResponse(Long id, String nome, String email, Perfil perfil, boolean ativo) {

    public static UsuarioResumoResponse de(Usuario usuario) {
        return new UsuarioResumoResponse(usuario.getId(), usuario.getNome(), usuario.getEmail(),
                usuario.getPerfil(), usuario.isAtivo());
    }
}
