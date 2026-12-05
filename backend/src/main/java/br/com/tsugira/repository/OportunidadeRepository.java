package br.com.tsugira.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.StatusOrganizacao;

public interface OportunidadeRepository extends JpaRepository<Oportunidade, Long> {

    // conta a oportunidade removida também: a remoção é só uma marca (ADR-014)
    boolean existsByCategoriaId(Long categoriaId);

    Optional<Oportunidade> findByIdAndRemovidaFalse(Long id);

    // RS-14: oportunidade de organização que não está aprovada não existe para o público
    Optional<Oportunidade> findByIdAndRemovidaFalseAndOrganizacaoStatus(Long id, StatusOrganizacao status);

    // no máximo uma linha: o índice único da V3 garante (ADR-038)
    Optional<Oportunidade> findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(Long organizacaoId, String chaveTitulo);

    // RS-50: a removida pela própria organização fica fora; a removida pelo ADMIN fica, com o registro. A ordem vem do Pageable.
    @Query("""
            select o from Oportunidade o
            where o.organizacao.id = :organizacaoId
              and (o.removida = false or exists (select d.id from DecisaoOportunidade d
                   where d.oportunidade = o and d.autorPerfil = br.com.tsugira.model.Perfil.ADMIN))
            """)
    Page<Oportunidade> listarDaOrganizacao(@Param("organizacaoId") Long organizacaoId, Pageable pageable);

    List<Oportunidade> findByOrganizacaoIdAndRemovidaFalse(Long organizacaoId);

    // UC-12, RS-14: as mesmas condições da busca pública; cada linha é [chave, total] e quem não tem oportunidade não vem
    @Query("""
            select o.categoria.id, count(o) from Oportunidade o
            where o.removida = false
              and o.organizacao.status = br.com.tsugira.model.StatusOrganizacao.APROVADA
              and o.prazo >= :hoje
            group by o.categoria.id
            """)
    List<Object[]> contarDisponiveisAbertasAgrupadasPorCategoria(@Param("hoje") LocalDate hoje);

    @Query("""
            select o.publicoPrioritario, count(o) from Oportunidade o
            where o.removida = false
              and o.organizacao.status = br.com.tsugira.model.StatusOrganizacao.APROVADA
              and o.prazo >= :hoje
            group by o.publicoPrioritario
            """)
    List<Object[]> contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(@Param("hoje") LocalDate hoje);

    // RS-14: a disponibilidade é filtrada aqui, na consulta; a comparação da cidade usa o agrupamento da coluna.
    // RS-18: o texto procura em título e descrição, e escape() faz de % e _ texto.
    @Query("""
            select o from Oportunidade o
            where o.removida = false
              and o.organizacao.status = br.com.tsugira.model.StatusOrganizacao.APROVADA
              and o.prazo >= :hoje
              and (:cidade is null or o.cidade = :cidade)
              and (:categoriaId is null or o.categoria.id = :categoriaId)
              and (:publicoPrioritario is null or o.publicoPrioritario = :publicoPrioritario)
              and (:texto is null
                   or o.titulo like %:#{escape([3] ?: '')}% escape :#{escapeCharacter()}
                   or o.descricao like %:#{escape([3] ?: '')}% escape :#{escapeCharacter()})
            order by o.prazo, o.id
            """)
    Page<Oportunidade> buscarDisponiveisAbertas(@Param("cidade") String cidade, @Param("categoriaId") Long categoriaId,
            @Param("publicoPrioritario") PublicoPrioritario publicoPrioritario, @Param("texto") String texto,
            @Param("hoje") LocalDate hoje, Pageable pageable);

    // O GROUP BY, não o DISTINCT, junta as grafias que só diferem em maiúsculas ou acentos (agrupamento da coluna), e o
    // limite do Pageable conta cidades. Agrupar e escolher a cidade na mesma consulta dá uma grafia qualquer do grupo
    // (MIN também), então vale a da oportunidade mais antiga do grupo. escape() faz de % e _ do termo texto (RS-18).
    @Query("""
            select o.cidade from Oportunidade o
            where o.id in (select min(x.id) from Oportunidade x
                           where x.removida = false
                             and x.organizacao.status = br.com.tsugira.model.StatusOrganizacao.APROVADA
                             and x.prazo >= :hoje
                             and x.cidade like :#{escape([0])}% escape :#{escapeCharacter()}
                           group by x.cidade)
            order by o.cidade
            """)
    List<String> sugerirCidades(String termo, @Param("hoje") LocalDate hoje, Pageable pageable);
}
