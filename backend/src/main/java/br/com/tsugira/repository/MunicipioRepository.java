package br.com.tsugira.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.tsugira.model.Municipio;
import br.com.tsugira.model.Uf;

public interface MunicipioRepository extends JpaRepository<Municipio, Integer> {

    List<Municipio> findByUf(Uf uf);
}
