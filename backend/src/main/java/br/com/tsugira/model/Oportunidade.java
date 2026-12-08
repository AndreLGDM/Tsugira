package br.com.tsugira.model;

import java.time.LocalDate;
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
import jakarta.persistence.Version;

/** A coluna gerada chave_ativa (V3) não é mapeada: quem a calcula é o banco (ADR-038). */
@Entity
@Table(name = "oportunidade")
public class Oportunidade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // trava otimista: edição e remoção lidas antes da outra gravação falham pela versão (RS-50; ADR-038)
    @Version
    private Long versao;

    @ManyToOne
    private Organizacao organizacao;

    @ManyToOne
    private Categoria categoria;

    private String titulo;

    private String descricao;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 30)
    private PublicoPrioritario publicoPrioritario;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 20)
    private Modalidade modalidade;

    private String cidade;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 2)
    private Uf uf;

    // código do município na lista do IBGE (RS-57); nulo no dado antigo e na ONLINE sem cidade
    private Integer codigoIbge;

    // nulo com ONLINE (RF-11 / CA-7)
    private String local;

    private LocalDateTime inicio;

    private LocalDate prazo;

    private int vagas;

    private String link;

    // a remoção é só uma marca (ADR-014)
    private boolean removida;

    private String chaveTitulo;

    private LocalDateTime criadaEm;

    // nula até a primeira edição aceita (RS-48)
    private LocalDateTime editadaEm;

    public boolean estaAberta(LocalDate hoje) {
        return !prazo.isBefore(hoje);
    }

    /**
     * RF-15 / CA-22: resumo do cartão, calculado e não gravado. Junta os espaços; acima de 140 caracteres corta
     * no fim da última palavra inteira que cabe em 139, tira a pontuação do fim e acrescenta "…" (U+2026).
     */
    public String resumoDaDescricao() {
        String texto = descricao.replaceAll("(?U)\\s+", " ").strip(); // (?U): mesmo conjunto de espaços do RS-16
        if (texto.length() <= 140) {
            return texto;
        }
        int fim = texto.lastIndexOf(' ', 139);
        if (fim < 0) { // palavra única maior que o limite: corte duro, sem partir par substituto
            fim = Character.isHighSurrogate(texto.charAt(138)) ? 138 : 139;
        }
        return texto.substring(0, fim).replaceAll("[\\s,;:.!?-]+$", "") + "…";
    }

    /** RS-14: removida ou de organização não aprovada não existe para o público. */
    public boolean estaDisponivel() {
        return !removida && organizacao.getStatus() == StatusOrganizacao.APROVADA;
    }

    /** RS-11: a organização tem responsável e o id dele é o da sessão. */
    public boolean pertenceA(Long usuarioId) {
        return organizacao.getUsuario() != null && organizacao.getUsuario().getId().equals(usuarioId);
    }

    public Long getId() {
        return id;
    }

    public Long getVersao() {
        return versao;
    }

    public Organizacao getOrganizacao() {
        return organizacao;
    }

    public void setOrganizacao(Organizacao organizacao) {
        this.organizacao = organizacao;
    }

    public Categoria getCategoria() {
        return categoria;
    }

    public void setCategoria(Categoria categoria) {
        this.categoria = categoria;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public PublicoPrioritario getPublicoPrioritario() {
        return publicoPrioritario;
    }

    public void setPublicoPrioritario(PublicoPrioritario publicoPrioritario) {
        this.publicoPrioritario = publicoPrioritario;
    }

    public Modalidade getModalidade() {
        return modalidade;
    }

    public void setModalidade(Modalidade modalidade) {
        this.modalidade = modalidade;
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

    public String getLocal() {
        return local;
    }

    public void setLocal(String local) {
        this.local = local;
    }

    public LocalDateTime getInicio() {
        return inicio;
    }

    public void setInicio(LocalDateTime inicio) {
        this.inicio = inicio;
    }

    public LocalDate getPrazo() {
        return prazo;
    }

    public void setPrazo(LocalDate prazo) {
        this.prazo = prazo;
    }

    public int getVagas() {
        return vagas;
    }

    public void setVagas(int vagas) {
        this.vagas = vagas;
    }

    public String getLink() {
        return link;
    }

    public void setLink(String link) {
        this.link = link;
    }

    public boolean isRemovida() {
        return removida;
    }

    public void setRemovida(boolean removida) {
        this.removida = removida;
    }

    public void setChaveTitulo(String chaveTitulo) {
        this.chaveTitulo = chaveTitulo;
    }

    public LocalDateTime getCriadaEm() {
        return criadaEm;
    }

    public void setCriadaEm(LocalDateTime criadaEm) {
        this.criadaEm = criadaEm;
    }

    public LocalDateTime getEditadaEm() {
        return editadaEm;
    }

    public void setEditadaEm(LocalDateTime editadaEm) {
        this.editadaEm = editadaEm;
    }
}
