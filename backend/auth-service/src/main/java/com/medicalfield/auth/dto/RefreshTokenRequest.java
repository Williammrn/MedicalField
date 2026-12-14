package com.medicalfield.auth.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.*;

public record RefreshTokenRequest(

    @NotBlank
    @Size(max = 512)
    @JsonProperty(
        value = "refresh_token",
        access = JsonProperty.Access.WRITE_ONLY
    )
    String refreshToken

) {
    @Override
    public String toString() {
        return "RefreshTokenRequest[token protegido]";
    }
}
