package br.com.tsugira.model;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** Histórico de decisões do ADMIN (RS-15): só recebe inserções, salvo o cnpj, posto em nulo na exclusão da conta (RS-52). */
@Entity
@Table(name = "decisao_organizacao")
public class DecisaoOrganizacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Organizacao organizacao;

    // só APROVADA ou REJEITADA
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 20)
    private StatusOrganizacao decisao;

    private String motivo;

    // só na aprovação
    private String observacao;

    @ElementCollection
    @CollectionTable(name = "decisao_conferencia", joinColumns = @JoinColumn(name = "decisao_id"))
    @Column(name = "conferencia")
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private Set<ConferenciaAprovacao> conferencias = new HashSet<>();

    private Long autorId;

    private LocalDateTime decididoEm;

    // cópia dos dados da organização no momento da decisão (RS-15); nula no registro antigo
    private String nome;

    private String descricao;

    private String cidade;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 2)
    private Uf uf;

    private String link;

    // cópia do CNPJ gravado na decisão; nula sem CNPJ, nos registros anteriores à V4 e depois da exclusão da conta (RS-52)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 14)
    private String cnpj;

    /** A regra única do selo "CNPJ verificado" (RS-52): aprovada, com a conferência e a cópia igual ao CNPJ gravado agora. */
    public boolean confereCnpj(String cnpjGravado) {
        return decisao == StatusOrganizacao.APROVADA && conferencias.contains(ConferenciaAprovacao.CNPJ_CONFERIDO)
                && cnpj != null && cnpj.equals(cnpjGravado);
    }

    public String getCnpj() {
        return cnpj;
    }

    public void setCnpj(String cnpj) {
        this.cnpj = cnpj;
    }

    public Organizacao getOrganizacao() {
        return organizacao;
    }

    public void setOrganizacao(Organizacao organizacao) {
        this.organizacao = organizacao;
    }

    public StatusOrganizacao getDecisao() {
        return decisao;
    }

    public void setDecisao(StatusOrganizacao decisao) {
        this.decisao = decisao;
    }

    public String getMotivo() {
        return motivo;
    }

    public void setMotivo(String motivo) {
        this.motivo = motivo;
    }

    public Long getAutorId() {
        return autorId;
    }

    public void setAutorId(Long autorId) {
        this.autorId = autorId;
    }

    public LocalDateTime getDecididoEm() {
        return decididoEm;
    }

    public void setDecididoEm(LocalDateTime decididoEm) {
        this.decididoEm = decididoEm;
    }

    public String getObservacao() {
        return observacao;
    }

    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }

    public Set<ConferenciaAprovacao> getConferencias() {
        return conferencias;
    }

    public void setConferencias(Set<ConferenciaAprovacao> conferencias) {
        this.conferencias = conferencias;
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
}
