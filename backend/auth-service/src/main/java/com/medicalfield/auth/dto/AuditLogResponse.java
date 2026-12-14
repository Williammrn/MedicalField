package com.medicalfield.auth.dto;

import com.medicalfield.auth.model.AuditLog;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;
import java.util.UUID;

public record AuditLogResponse(

    UUID id,

    @JsonProperty("data_hora")
    Instant dataHora,

    String ip,

    @JsonProperty("profissional_id")
    UUID profissionalId,

    @JsonProperty("metodo_http")
    String metodoHttp,

    String rota,

    @JsonProperty("status_http")
    int statusHttp,

    @JsonProperty("tempo_processamento_ms")
    long tempoProcessamentoMs

) {

    public static AuditLogResponse fromEntity(
        AuditLog log
    ) {

        return new AuditLogResponse(
            log.getId(),
            log.getDataHora(),
            log.getIp().getHostAddress(),
            log.getProfissionalId(),
            log.getMetodoHttp(),
            log.getRota(),
            log.getStatusHttp(),
            log.getTempoProcessamentoMs()
        );
    }
}
