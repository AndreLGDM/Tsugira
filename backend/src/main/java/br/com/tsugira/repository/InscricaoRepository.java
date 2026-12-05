package br.com.tsugira.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.Inscricao;
import br.com.tsugira.model.StatusInscricao;

public interface InscricaoRepository extends JpaRepository<Inscricao, Long> {

    long countByOportunidadeIdAndStatus(Long oportunidadeId, StatusInscricao status);

    @EntityGraph(attributePaths = "usuario")
    Page<Inscricao> findByOportunidadeId(Long oportunidadeId, Pageable pageable);

    @EntityGraph(attributePaths = { "oportunidade.organizacao", "oportunidade.categoria" })
    Page<Inscricao> findByUsuarioId(Long usuarioId, Pageable pageable);

    @EntityGraph(attributePaths = { "oportunidade.organizacao", "oportunidade.categoria" })
    Page<Inscricao> findByUsuarioIdAndOportunidadeId(Long usuarioId, Long oportunidadeId, Pageable pageable);

    boolean existsByUsuarioIdAndOportunidadeId(Long usuarioId, Long oportunidadeId);

    // UC-08: roda dentro da transação de UsuarioService.excluirConta
    long deleteByUsuarioId(Long usuarioId);
}
