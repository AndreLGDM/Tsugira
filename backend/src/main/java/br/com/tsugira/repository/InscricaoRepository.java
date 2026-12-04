package br.com.tsugira.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.Inscricao;
import br.com.tsugira.model.StatusInscricao;

public interface InscricaoRepository extends JpaRepository<Inscricao, Long> {

    long countByOportunidadeIdAndStatus(Long oportunidadeId, StatusInscricao status);

    Page<Inscricao> findByOportunidadeId(Long oportunidadeId, Pageable pageable);

    Page<Inscricao> findByUsuarioId(Long usuarioId, Pageable pageable);

    Page<Inscricao> findByUsuarioIdAndOportunidadeId(Long usuarioId, Long oportunidadeId, Pageable pageable);

    boolean existsByUsuarioIdAndOportunidadeId(Long usuarioId, Long oportunidadeId);
}
