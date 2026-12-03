package br.com.tsugira.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.Organizacao;
import br.com.tsugira.model.StatusOrganizacao;

public interface OrganizacaoRepository extends JpaRepository<Organizacao, Long> {

    Optional<Organizacao> findByUsuarioId(Long usuarioId);

    // organização sem responsável (conta excluída, ADR-014) não é analisada nem listada
    Optional<Organizacao> findByIdAndUsuarioIsNotNull(Long id);

    Page<Organizacao> findByUsuarioIsNotNull(Pageable pageable);

    Page<Organizacao> findByStatusAndUsuarioIsNotNull(StatusOrganizacao status, Pageable pageable);

    // sem UsuarioIsNotNull, de propósito: conta também a que ficou sem responsável (RS-48); o agrupamento da coluna
    // ignora maiúsculas e acentos
    List<Organizacao> findByNomeAndIdNotOrderByIdAsc(String nome, Long id);
}
