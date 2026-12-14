package com.medicalfield.auth.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

class PasswordServiceTest {

    private PasswordService passwordService;

    @BeforeEach
    void setUp() {
        passwordService = new PasswordService(
            new BCryptPasswordEncoder(12)
        );
    }

    @Test
    void deveGerarHashDaSenha() {
        String senha = "SenhaTeste@2026";
        String hash = passwordService.encode(senha);

        assertNotNull(hash);
        assertNotEquals(senha, hash);
        assertEquals(60, hash.length());
    }

    @Test
    void deveValidarSenhaCorreta() {
        String senha = "SenhaTeste@2026";
        String hash = passwordService.encode(senha);

        assertTrue(passwordService.matches(senha, hash));
    }

    @Test
    void deveRejeitarSenhaIncorreta() {
        String hash = passwordService.encode("SenhaTeste@2026");

        assertFalse(
            passwordService.matches("SenhaIncorreta", hash)
        );
    }

    @Test
    void deveGerarHashesDiferentes() {
        String senha = "SenhaTeste@2026";

        String hash1 = passwordService.encode(senha);
        String hash2 = passwordService.encode(senha);

        assertNotEquals(hash1, hash2);
        assertTrue(passwordService.matches(senha, hash1));
        assertTrue(passwordService.matches(senha, hash2));
    }

    @Test
    void deveRejeitarSenhaCurta() {
        assertThrows(
            IllegalArgumentException.class,
            () -> passwordService.encode("123")
        );
    }

    @Test
    void deveRejeitarSenhaNula() {
        assertThrows(
            IllegalArgumentException.class,
            () -> passwordService.encode(null)
        );
    }

    @Test
    void deveRejeitarSenhaVazia() {
        assertThrows(
            IllegalArgumentException.class,
            () -> passwordService.encode("")
        );
    }

    @Test
    void deveRejeitarSenhaMaiorQue72Bytes() {
        assertThrows(
            IllegalArgumentException.class,
            () -> passwordService.encode("a".repeat(73))
        );
    }

    @Test
    void deveValidarLimiteUnicode() {
        assertThrows(
            IllegalArgumentException.class,
            () -> passwordService.encode("\u00e1".repeat(37))
        );
    }

    @Test
    void deveRejeitarHashNulo() {
        assertFalse(
            passwordService.matches("SenhaTeste@2026", null)
        );
    }
}
