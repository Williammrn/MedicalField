package com.medicalfield.auth.dto;

import com.medicalfield.auth.model.Dispositivo;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;
import java.util.UUID;

public record DispositivoResponse(

    UUID id,

    String nome,

    String identificador,

    boolean ativo,

    @JsonProperty("criado_em")
    Instant criadoEm,

    @JsonProperty("ultimo_acesso")
    Instant ultimoAcesso

) {

    public static DispositivoResponse fromEntity(
        Dispositivo dispositivo
    ) {

        if (dispositivo == null) {
            return null;
        }

        return new DispositivoResponse(
            dispositivo.getId(),
            dispositivo.getNome(),
            dispositivo.getIdentificador(),
            dispositivo.isAtivo(),
            dispositivo.getCriadoEm(),
            dispositivo.getUltimoAcesso()
        );
    }
}
