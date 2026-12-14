package com.medicalfield.auth.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sessoes", schema = "authentication")
public class Sessao {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "profissional_id", nullable = false)
    private Profissional profissional;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dispositivo_id")
    private Dispositivo dispositivo;

    @JsonIgnore
    @Column(
        name = "refresh_token_hash",
        nullable = false,
        unique = true,
        columnDefinition = "TEXT"
    )
    private String refreshTokenHash;

    @Column(name = "criada_em", nullable = false, updatable = false)
    private Instant criadaEm;

    @Column(name = "expira_em", nullable = false)
    private Instant expiraEm;

    @Column(name = "revogada_em")
    private Instant revogadaEm;

    public Sessao() {
    }

    @PrePersist
    protected void onCreate() {
        if (criadaEm == null) {
            criadaEm = Instant.now();
        }
    }

    public UUID getId() {
        return id;
    }

    public Profissional getProfissional() {
        return profissional;
    }

    public void setProfissional(Profissional profissional) {
        this.profissional = profissional;
    }

    public Dispositivo getDispositivo() {
        return dispositivo;
    }

    public void setDispositivo(Dispositivo dispositivo) {
        this.dispositivo = dispositivo;
    }

    public String getRefreshTokenHash() {
        return refreshTokenHash;
    }

    public void setRefreshTokenHash(String refreshTokenHash) {
        this.refreshTokenHash = refreshTokenHash;
    }

    public Instant getCriadaEm() {
        return criadaEm;
    }

    public Instant getExpiraEm() {
        return expiraEm;
    }

    public void setExpiraEm(Instant expiraEm) {
        this.expiraEm = expiraEm;
    }

    public Instant getRevogadaEm() {
        return revogadaEm;
    }

    public void setRevogadaEm(Instant revogadaEm) {
        this.revogadaEm = revogadaEm;
    }

    public boolean isValida() {
        return revogadaEm == null
            && expiraEm != null
            && expiraEm.isAfter(Instant.now());
    }

    public void revogar() {
        if (revogadaEm == null) {
            revogadaEm = Instant.now();
        }
    }
}