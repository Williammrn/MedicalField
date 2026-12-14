package com.medicalfield.auth.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record LoginResponse(

    @JsonProperty("access_token")
    String accessToken,

    @JsonProperty("refresh_token")
    String refreshToken,

    @JsonProperty("token_type")
    String tokenType,

    @JsonProperty("expires_in")
    long expiresIn,

    ProfissionalResponse profissional,

    DispositivoResponse dispositivo

) {
    @Override
    public String toString() {
        return "LoginResponse[tokens protegidos]";
    }
}
