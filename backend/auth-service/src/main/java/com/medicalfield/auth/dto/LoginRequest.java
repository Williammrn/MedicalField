package com.medicalfield.auth.dto;

import com.medicalfield.auth.model.TipoRegistro;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.*;

public record LoginRequest(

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
    @Size(max = 72)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    String senha,

    @Size(max = 150)
    @JsonProperty("identificador_dispositivo")
    String identificadorDispositivo

) {
    @Override
    public String toString() {
        return "LoginRequest[credenciais protegidas]";
    }
}
