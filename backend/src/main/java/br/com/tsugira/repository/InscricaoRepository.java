package br.com.tsugira.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.Inscricao;
import br.com.tsugira.model.StatusInscricao;

/** Fatia 4: só a contagem da edição da oportunidade (RF-13 / CA-4); os demais métodos entram na fatia 5. */
public interface InscricaoRepository extends JpaRepository<Inscricao, Long> {

    long countByOportunidadeIdAndStatus(Long oportunidadeId, StatusInscricao status);
}
