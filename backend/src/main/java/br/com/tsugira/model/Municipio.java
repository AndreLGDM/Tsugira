package br.com.tsugira.model;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Município da lista do IBGE (V5, RS-57): só leitura, o código é o do IBGE e não é gerado. */
@Entity
@Table(name = "municipio")
public class Municipio {

    @Id
    private Integer codigo;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 2)
    private Uf uf;

    private String nome;

    public Integer getCodigo() {
        return codigo;
    }

    public Uf getUf() {
        return uf;
    }

    public String getNome() {
        return nome;
    }
}
