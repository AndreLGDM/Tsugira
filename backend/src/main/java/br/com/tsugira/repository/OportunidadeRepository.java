package br.com.tsugira.repository;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.query.EscapeCharacter;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;

import br.com.tsugira.model.Oportunidade;
import br.com.tsugira.model.PublicoPrioritario;
import br.com.tsugira.model.StatusOrganizacao;

public interface OportunidadeRepository extends JpaRepository<Oportunidade, Long>, JpaSpecificationExecutor<Oportunidade> {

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

    /**
     * RS-14: disponível e aberta entram sempre, fora de qualquer OU. Cada termo é um grupo de OU (começo de palavra em
     * cinco colunas, público em {@code publicos}, categoria em {@code categoriaIds}); entre termos, E. RS-26: a ordem
     * (prazo, id) é fixada aqui e a do Pageable cai. RS-18: só parâmetros; o escape de % e _ está em um ponto, abaixo.
     */
    default Page<Oportunidade> buscarDisponiveisAbertas(Long categoriaId, PublicoPrioritario publicoPrioritario,
            List<TermoDaBusca> termos, LocalDate hoje, Pageable pageable) {
        Specification<Oportunidade> consulta = (oportunidade, query, cb) -> {
            List<Predicate> condicoes = new ArrayList<>();
            condicoes.add(cb.isFalse(oportunidade.get("removida")));
            condicoes.add(cb.equal(oportunidade.get("organizacao").get("status"), StatusOrganizacao.APROVADA));
            condicoes.add(cb.greaterThanOrEqualTo(oportunidade.<LocalDate>get("prazo"), hoje));
            if (categoriaId != null) {
                condicoes.add(cb.equal(oportunidade.get("categoria").get("id"), categoriaId));
            }
            if (publicoPrioritario != null) {
                condicoes.add(cb.equal(oportunidade.get("publicoPrioritario"), publicoPrioritario));
            }
            for (TermoDaBusca termo : termos) {
                List<Predicate> ou = new ArrayList<>();
                List<Expression<String>> colunas = List.of(oportunidade.get("titulo"), oportunidade.get("descricao"),
                        oportunidade.get("cidade"), oportunidade.get("categoria").get("nome"),
                        oportunidade.get("organizacao").get("nome"));
                for (String padrao : padroesDeComecoDePalavra(termo.palavra())) {
                    colunas.forEach(coluna -> ou.add(cb.like(coluna, padrao, EscapeCharacter.DEFAULT.getEscapeCharacter())));
                }
                if (!termo.publicos().isEmpty()) {
                    ou.add(oportunidade.get("publicoPrioritario").in(termo.publicos()));
                }
                if (!termo.categoriaIds().isEmpty()) {
                    ou.add(oportunidade.get("categoria").get("id").in(termo.categoriaIds()));
                }
                condicoes.add(cb.or(ou.toArray(Predicate[]::new)));
            }
            return cb.and(condicoes.toArray(Predicate[]::new));
        };
        return findAll(consulta, PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by("prazo", "id")));
    }

    // o único ponto que monta padrão de busca pública: começo do campo, depois de espaço, depois de quebra de linha,
    // com o apóstrofo nas duas grafias (comum e tipográfico), pois o texto gravado pode ter qualquer uma
    private static List<String> padroesDeComecoDePalavra(String palavra) {
        String comum = palavra.replace('’', '\'');
        return Stream.of(comum, comum.replace('\'', '’')).distinct().map(EscapeCharacter.DEFAULT::escape)
                .flatMap(texto -> Stream.of(texto + "%", "% " + texto + "%", "%\n" + texto + "%")).toList();
    }
}
