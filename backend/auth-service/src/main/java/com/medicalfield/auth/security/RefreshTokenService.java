package com.medicalfield.auth.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RefreshTokenService {

    private static final int TOKEN_BYTES = 64;

    private final SecureRandom secureRandom =
        new SecureRandom();

    private final long refreshTokenExpiration;

    public RefreshTokenService(
        @Value("${jwt.refresh-token-expiration}")
        long refreshTokenExpiration
    ) {
        this.refreshTokenExpiration =
            refreshTokenExpiration;
    }

    public String gerarToken() {

        byte[] bytes = new byte[TOKEN_BYTES];

        secureRandom.nextBytes(bytes);

        return Base64.getUrlEncoder()
            .withoutPadding()
            .encodeToString(bytes);
    }

    public String gerarHash(String token) {

        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException(
                "Refresh token invalido"
            );
        }

        try {

            MessageDigest digest =
                MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                "Algoritmo SHA-256 indisponivel",
                exception
            );
        }
    }

    public Instant gerarDataExpiracao() {
        return Instant.now()
            .plusSeconds(refreshTokenExpiration);
    }

    public long getRefreshTokenExpiration() {
        return refreshTokenExpiration;
    }
}
