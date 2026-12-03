package br.com.tsugira.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "categoria")
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // sempre normalizado por CategoriaService.normalizarNome (RS-16)
    private String nome;

    // nome sem acento, maiúscula, dígito, espaço nem pontuação: a unicidade vem daqui (RS-16)
    private String chave;

    public Long getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public void setChave(String chave) {
        this.chave = chave;
    }
}
