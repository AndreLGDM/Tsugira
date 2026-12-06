package br.com.tsugira.model;

import java.time.LocalDateTime;
import java.util.Locale;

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
import jakarta.persistence.Version;

@Entity
@Table(name = "organizacao")
public class Organizacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // nulo quando o responsável excluiu a conta (ADR-014)
    @ManyToOne
    private Usuario usuario;

    private String nome;

    private String descricao;

    private String cidade;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 2)
    private Uf uf;

    // código do município na lista do IBGE (RS-57); nulo no dado antigo
    private Integer codigoIbge;

    private String link;

    // 14 posições normalizadas, ou nulo (RS-52)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 14)
    private String cnpj;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 20)
    private StatusOrganizacao status;

    private String motivoRejeicao;

    private LocalDateTime criadoEm;

    // nula até a primeira edição do perfil (RS-48)
    private LocalDateTime editadoEm;

    // nula enquanto o responsável existe; gravada ao excluir a conta dele (RF-27 / CA-6)
    private LocalDateTime contaExcluidaEm;

    // trava otimista: a gravação feita a partir de uma leitura antiga falha (RS-15)
    @Version
    private Long versao;

    /** A forma gravada do CNPJ (RS-52): sem espaços, pontos, barra nem hífen, em maiúsculas; sem CNPJ vira nulo. */
    public static String normalizarCnpj(String cnpj) {
        if (cnpj == null || cnpj.isBlank()) {
            return null;
        }
        return cnpj.replaceAll("[\\s\u00A0./-]", "").toUpperCase(Locale.ROOT);
    }

    public Long getId() {
        return id;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getCidade() {
        return cidade;
    }

    public void setCidade(String cidade) {
        this.cidade = cidade;
    }

    public Integer getCodigoIbge() {
        return codigoIbge;
    }

    public void setCodigoIbge(Integer codigoIbge) {
        this.codigoIbge = codigoIbge;
    }

    /** RS-57: cidade preenchida sem código é dado antigo, que não está na lista do IBGE. */
    public boolean cidadeForaDaLista() {
        return cidade != null && codigoIbge == null;
    }

    public Uf getUf() {
        return uf;
    }

    public void setUf(Uf uf) {
        this.uf = uf;
    }

    public String getLink() {
        return link;
    }

    public void setLink(String link) {
        this.link = link;
    }

    public String getCnpj() {
        return cnpj;
    }

    public void setCnpj(String cnpj) {
        this.cnpj = cnpj;
    }

    public StatusOrganizacao getStatus() {
        return status;
    }

    public void setStatus(StatusOrganizacao status) {
        this.status = status;
    }

    public String getMotivoRejeicao() {
        return motivoRejeicao;
    }

    public void setMotivoRejeicao(String motivoRejeicao) {
        this.motivoRejeicao = motivoRejeicao;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public LocalDateTime getEditadoEm() {
        return editadoEm;
    }

    public void setEditadoEm(LocalDateTime editadoEm) {
        this.editadoEm = editadoEm;
    }

    public LocalDateTime getContaExcluidaEm() {
        return contaExcluidaEm;
    }

    public void setContaExcluidaEm(LocalDateTime contaExcluidaEm) {
        this.contaExcluidaEm = contaExcluidaEm;
    }

    public Long getVersao() {
        return versao;
    }

    public void setVersao(Long versao) {
        this.versao = versao;
    }
}
