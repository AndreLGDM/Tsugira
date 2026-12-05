package br.com.tsugira.model;

import java.time.LocalDate;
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
import jakarta.persistence.Table;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;

    private String email;

    // só o hash BCrypt (RS-01)
    private String senha;

    // nula só na conta ADMIN (ADR-017)
    private LocalDate dataNascimento;

    // VARCHAR no banco; sem isto o Hibernate espera o tipo ENUM nativo do MySQL
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(length = 20)
    private Perfil perfil;

    private boolean ativo;

    private LocalDateTime criadoEm;

    // RS-40: o corte das sessões; token emitido antes dele não vale. Nula até a primeira troca ou redefinição.
    private LocalDateTime senhaAlteradaEm;

    /** Única regra de normalização do e-mail (RS-16): sem acento removido, sem a localidade da JVM. */
    public static String normalizarEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    public Long getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSenha() {
        return senha;
    }

    public void setSenha(String senha) {
        this.senha = senha;
    }

    public LocalDate getDataNascimento() {
        return dataNascimento;
    }

    public void setDataNascimento(LocalDate dataNascimento) {
        this.dataNascimento = dataNascimento;
    }

    public Perfil getPerfil() {
        return perfil;
    }

    public void setPerfil(Perfil perfil) {
        this.perfil = perfil;
    }

    public boolean isAtivo() {
        return ativo;
    }

    public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }

    public LocalDateTime getSenhaAlteradaEm() {
        return senhaAlteradaEm;
    }

    public void setSenhaAlteradaEm(LocalDateTime senhaAlteradaEm) {
        this.senhaAlteradaEm = senhaAlteradaEm;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }
}
