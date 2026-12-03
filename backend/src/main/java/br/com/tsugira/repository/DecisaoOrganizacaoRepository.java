package br.com.tsugira.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.tsugira.model.DecisaoOrganizacao;

/** Só leitura e inserção: o histórico nunca é alterado nem apagado (RS-15). */
public interface DecisaoOrganizacaoRepository extends JpaRepository<DecisaoOrganizacao, Long> {

    List<DecisaoOrganizacao> findByOrganizacaoIdOrderByDecididoEmDescIdDesc(Long organizacaoId);

    // a primeira do histórico de cada organização: a mesma ordem da consulta acima
    @Query("""
            select d from DecisaoOrganizacao d
            where d.organizacao.id in :organizacaoIds
              and not exists (select 1 from DecisaoOrganizacao o
                              where o.organizacao = d.organizacao
                                and (o.decididoEm > d.decididoEm or (o.decididoEm = d.decididoEm and o.id > d.id)))
            """)
    List<DecisaoOrganizacao> buscarUltimasPorOrganizacao(@Param("organizacaoIds") Collection<Long> organizacaoIds);
}
