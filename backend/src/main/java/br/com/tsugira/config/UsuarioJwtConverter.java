package br.com.tsugira.config;

import java.util.List;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import br.com.tsugira.model.Usuario;
import br.com.tsugira.repository.UsuarioRepository;

/** Carrega o usuário do banco a cada requisição: o perfil não vem do token (RS-06, RS-10). */
@Component
public class UsuarioJwtConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    private final UsuarioRepository usuarioRepository;

    public UsuarioJwtConverter(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        Usuario usuario;
        try {
            usuario = usuarioRepository.findById(Long.valueOf(jwt.getSubject()))
                    .orElseThrow(() -> new BadCredentialsException("Usuário do token não existe"));
        } catch (NumberFormatException e) {
            throw new BadCredentialsException("Token sem id de usuário");
        }
        if (!usuario.isAtivo()) {
            throw new DisabledException("Usuário inativo");
        }
        // o principal é o id: o controller o recebe com @AuthenticationPrincipal Long
        return new UsernamePasswordAuthenticationToken(usuario.getId(), null,
                List.of(new SimpleGrantedAuthority(usuario.getPerfil().name())));
    }
}
