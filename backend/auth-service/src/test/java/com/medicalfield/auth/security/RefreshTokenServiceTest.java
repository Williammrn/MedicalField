package com.medicalfield.auth.security;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class RefreshTokenServiceTest {

    private final RefreshTokenService service =
        new RefreshTokenService(604800);

    @Test
    void deveGerarToken() {

        String token = service.gerarToken();

        assertNotNull(token);
        assertEquals(86, token.length());
    }

    @Test
    void deveGerarTokensDiferentes() {

        String token1 = service.gerarToken();
        String token2 = service.gerarToken();

        assertNotEquals(token1, token2);
    }

    @Test
    void deveGerarHashSha256() {

        String token = service.gerarToken();
        String hash = service.gerarHash(token);

        assertEquals(64, hash.length());
        assertNotEquals(token, hash);
    }

    @Test
    void deveGerarMesmoHashParaMesmoToken() {

        String token = service.gerarToken();

        assertEquals(
            service.gerarHash(token),
            service.gerarHash(token)
        );
    }

    @Test
    void deveGerarDataExpiracao() {

        Instant antes = Instant.now()
            .plusSeconds(604800);

        Instant expiracao =
            service.gerarDataExpiracao();

        Instant depois = Instant.now()
            .plusSeconds(604800);

        assertFalse(expiracao.isBefore(antes));
        assertFalse(expiracao.isAfter(depois));
    }

    @Test
    void deveRejeitarTokenNulo() {

        assertThrows(
            IllegalArgumentException.class,
            () -> service.gerarHash(null)
        );
    }
}
