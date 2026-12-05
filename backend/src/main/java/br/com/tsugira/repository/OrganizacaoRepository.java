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

    // RF-08 / CA-33: só as de conta excluída
    Page<Organizacao> findByUsuarioIsNull(Pageable pageable);

    // RS-18: a raiz é parâmetro (LIKE ?%); só tem 0-9 e A-Z, porque vem do CNPJ já normalizado
    List<Organizacao> findByCnpjStartingWithAndIdNotOrderByIdAsc(String raiz, Long id);

    // sem UsuarioIsNotNull, de propósito: conta também a que ficou sem responsável (RS-48); quem filtra pela
    // chave do nome é o service
    List<Organizacao> findByIdNotOrderByIdAsc(Long id);
}
