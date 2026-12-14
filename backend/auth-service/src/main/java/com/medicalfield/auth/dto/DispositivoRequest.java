package com.medicalfield.auth.dto;

import jakarta.validation.constraints.*;

public record DispositivoRequest(

    @NotBlank
    @Size(max = 100)
    String nome,

    @NotBlank
    @Size(max = 150)
    String identificador

) {
}
