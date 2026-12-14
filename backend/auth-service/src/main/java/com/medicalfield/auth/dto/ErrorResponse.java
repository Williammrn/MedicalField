package com.medicalfield.auth.dto;

import java.time.Instant;
import java.util.Map;

public record ErrorResponse(

    Instant timestamp,

    int status,

    String erro,

    String mensagem,

    String rota,

    Map<String, String> detalhes

) {

    public static ErrorResponse of(
        int status,
        String erro,
        String mensagem,
        String rota
    ) {

        return new ErrorResponse(
            Instant.now(),
            status,
            erro,
            mensagem,
            rota,
            Map.of()
        );
    }
}
