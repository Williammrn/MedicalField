package com.medicalfield.auth.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.net.InetAddress;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "audit_logs", schema = "authentication")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "data_hora", nullable = false, updatable = false)
    private Instant dataHora;

    @JdbcTypeCode(SqlTypes.INET)
    @Column(nullable = false, columnDefinition = "INET")
    private InetAddress ip;

    @Column(name = "profissional_id")
    private UUID profissionalId;

    @Column(name = "metodo_http", nullable = false, length = 10)
    private String metodoHttp;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String rota;

    @Column(name = "status_http", nullable = false)
    private int statusHttp;

    @Column(name = "tempo_processamento_ms", nullable = false)
    private long tempoProcessamentoMs;

    public AuditLog() {
    }

    @PrePersist
    protected void onCreate() {
        if (dataHora == null) {
            dataHora = Instant.now();
        }
    }

    public UUID getId() {
        return id;
    }

    public Instant getDataHora() {
        return dataHora;
    }

    public void setDataHora(Instant dataHora) {
        this.dataHora = dataHora;
    }

    public InetAddress getIp() {
        return ip;
    }

    public void setIp(InetAddress ip) {
        this.ip = ip;
    }

    public UUID getProfissionalId() {
        return profissionalId;
    }

    public void setProfissionalId(UUID profissionalId) {
        this.profissionalId = profissionalId;
    }

    public String getMetodoHttp() {
        return metodoHttp;
    }

    public void setMetodoHttp(String metodoHttp) {
        this.metodoHttp = metodoHttp;
    }

    public String getRota() {
        return rota;
    }

    public void setRota(String rota) {
        this.rota = rota;
    }

    public int getStatusHttp() {
        return statusHttp;
    }

    public void setStatusHttp(int statusHttp) {
        this.statusHttp = statusHttp;
    }

    public long getTempoProcessamentoMs() {
        return tempoProcessamentoMs;
    }

    public void setTempoProcessamentoMs(long tempoProcessamentoMs) {
        this.tempoProcessamentoMs = tempoProcessamentoMs;
    }
}