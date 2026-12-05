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

/**
 * Histórico de desativação de contas (RS-51): só recebe inserções. usuarioId e autorId são números, sem relação JPA,
 * para o registro sobreviver à exclusão das contas (SG-6).
 */
@Entity
@Table(name = "decisao_usuario")
public class DecisaoUsuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long usuarioId;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 20)
    private AcaoUsuario acao;

    private Long autorId;

    private LocalDateTime decididoEm;

    // nulo na reativação pelo ADMIN; a inicialização grava "ADMIN_EMAIL atual" (RS-55)
    private String motivo;

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public void setAcao(AcaoUsuario acao) {
        this.acao = acao;
    }

    public void setAutorId(Long autorId) {
        this.autorId = autorId;
    }

    public void setDecididoEm(LocalDateTime decididoEm) {
        this.decididoEm = decididoEm;
    }

    public void setMotivo(String motivo) {
        this.motivo = motivo;
    }
}
