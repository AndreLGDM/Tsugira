package br.com.tsugira.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.DecisaoOportunidade;
import br.com.tsugira.model.Perfil;

/** O histórico só recebe inserções (save herdado) e esta leitura: nunca é alterado nem apagado (RS-50). */
public interface DecisaoOportunidadeRepository extends JpaRepository<DecisaoOportunidade, Long> {

    List<DecisaoOportunidade> findByOportunidadeIdInAndAutorPerfil(Collection<Long> oportunidadeIds, Perfil autorPerfil);
}
