package br.com.tsugira.repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.tsugira.model.RedefinicaoSenha;

public interface RedefinicaoSenhaRepository extends JpaRepository<RedefinicaoSenha, Long> {

    Optional<RedefinicaoSenha> findByTokenHash(String tokenHash);

    Optional<RedefinicaoSenha> findByUsuarioId(Long usuarioId);

    // RS-37: uma remoção só, condicionada ao vencimento; de dois usos ao mesmo tempo, só um encontra a linha
    @Modifying
    @Query("delete from RedefinicaoSenha r where r.tokenHash = :tokenHash and r.venceEm > :agora")
    int consumir(@Param("tokenHash") String tokenHash, @Param("agora") LocalDateTime agora);

    long deleteByUsuarioId(Long usuarioId);
}
