package br.com.tsugira.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Histórico das decisões do ADMIN sobre categorias (RS-49): só inserções; sem @ManyToOne, para sobreviver à remoção. */
@Entity
@Table(name = "decisao_categoria")
public class DecisaoCategoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long categoriaId;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 20)
    private AcaoCategoria acao;

    private String nomeAnterior;

    private String nomeNovo;

    private String motivo;

    private Long autorId;

    private LocalDateTime decididoEm;

    public void setCategoriaId(Long categoriaId) {
        this.categoriaId = categoriaId;
    }

    public void setAcao(AcaoCategoria acao) {
        this.acao = acao;
    }

    public void setNomeAnterior(String nomeAnterior) {
        this.nomeAnterior = nomeAnterior;
    }

    public void setNomeNovo(String nomeNovo) {
        this.nomeNovo = nomeNovo;
    }

    public void setMotivo(String motivo) {
        this.motivo = motivo;
    }

    public void setAutorId(Long autorId) {
        this.autorId = autorId;
    }

    public void setDecididoEm(LocalDateTime decididoEm) {
        this.decididoEm = decididoEm;
    }
}
