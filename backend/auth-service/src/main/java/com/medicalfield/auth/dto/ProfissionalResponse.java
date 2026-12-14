package com.medicalfield.auth.dto;

import com.medicalfield.auth.model.Profissional;
import com.medicalfield.auth.model.TipoRegistro;
import com.medicalfield.auth.model.Perfil;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;
import java.util.UUID;

public record ProfissionalResponse(

    UUID id,

    String nome,

    @JsonProperty("tipo_registro")
    TipoRegistro tipoRegistro,

    @JsonProperty("numero_registro")
    String numeroRegistro,

    String uf,

    Perfil perfil,

    boolean ativo,

    @JsonProperty("criado_em")
    Instant criadoEm

) {

    public static ProfissionalResponse fromEntity(
        Profissional profissional
    ) {

        return new ProfissionalResponse(
            profissional.getId(),
            profissional.getNome(),
            profissional.getTipoRegistro(),
            profissional.getNumeroRegistro(),
            profissional.getUf(),
            profissional.getPerfil(),
            profissional.isAtivo(),
            profissional.getCriadoEm()
        );
    }
}
