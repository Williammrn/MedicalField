package com.medicalfield.auth.dto;

import com.medicalfield.auth.model.Perfil;
import com.medicalfield.auth.model.TipoRegistro;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.*;

public record ProfissionalRequest(

    @NotBlank
    @Size(max = 150)
    String nome,

    @NotNull
    @JsonProperty("tipo_registro")
    TipoRegistro tipoRegistro,

    @NotBlank
    @Size(max = 30)
    @JsonProperty("numero_registro")
    String numeroRegistro,

    @Pattern(regexp = "^([A-Z]{2})?$")
    String uf,

    @NotBlank
    @Size(min = 12, max = 72)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    String senha,

    @NotNull
    Perfil perfil

) {
    @Override
    public String toString() {
        return "ProfissionalRequest[dados protegidos]";
    }
}
