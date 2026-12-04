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
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** Registro das remoções de oportunidade (RS-50): só inserções; autorId é só o número, sem associação com Usuario. */
@Entity
@Table(name = "decisao_oportunidade")
public class DecisaoOportunidade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Oportunidade oportunidade;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 20)
    private AcaoOportunidade acao;

    private Long autorId;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 20)
    private Perfil autorPerfil;

    private LocalDateTime decididoEm;

    // cópia do título no momento da decisão
    private String titulo;

    private String motivo;

    public Long getId() {
        return id;
    }

    public Oportunidade getOportunidade() {
        return oportunidade;
    }

    public void setOportunidade(Oportunidade oportunidade) {
        this.oportunidade = oportunidade;
    }

    public void setAcao(AcaoOportunidade acao) {
        this.acao = acao;
    }

    public void setAutorId(Long autorId) {
        this.autorId = autorId;
    }

    public void setAutorPerfil(Perfil autorPerfil) {
        this.autorPerfil = autorPerfil;
    }

    public LocalDateTime getDecididoEm() {
        return decididoEm;
    }

    public void setDecididoEm(LocalDateTime decididoEm) {
        this.decididoEm = decididoEm;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getMotivo() {
        return motivo;
    }

    public void setMotivo(String motivo) {
        this.motivo = motivo;
    }
}
