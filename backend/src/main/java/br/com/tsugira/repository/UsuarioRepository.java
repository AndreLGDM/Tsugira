package br.com.tsugira.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.tsugira.model.Perfil;
import br.com.tsugira.model.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    // UC-33, RS-55: as outras contas ADMIN ativas, que a inicialização desativa
    List<Usuario> findByPerfilAndAtivoTrueAndIdNot(Perfil perfil, Long id);

    // UC-31, RS-16, RS-18: filtro nulo é ignorado; a busca só compara nome e e-mail, e escape() faz de % e _ texto.
    // O nome usa o agrupamento da coluna (sem maiúsculas nem acentos); o e-mail só tem minúsculas, e o service já
    // passou a busca a minúsculas. A ordem vem do Pageable.
    @Query("""
            select u from Usuario u
            where (:ativo is null or u.ativo = :ativo)
              and (:perfil is null or u.perfil = :perfil)
              and (:busca is null
                   or u.nome like %:#{escape([2] ?: '')}% escape :#{escapeCharacter()}
                   or u.email like %:#{escape([2] ?: '')}% escape :#{escapeCharacter()})
            """)
    Page<Usuario> listarComFiltros(@Param("ativo") Boolean ativo, @Param("perfil") Perfil perfil,
            @Param("busca") String busca, Pageable pageable);
}
