package com.medicalfield.auth.security;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;

@Service
public class PasswordService {

    private final PasswordEncoder passwordEncoder;

    public PasswordService(PasswordEncoder passwordEncoder) {
        this.passwordEncoder = passwordEncoder;
    }

    public String encode(String senha) {

        if (senha == null || senha.isBlank()) {
            throw new IllegalArgumentException(
                "A senha e obrigatoria"
            );
        }

        if (senha.length() < 12) {
            throw new IllegalArgumentException(
                "A senha deve possuir pelo menos 12 caracteres"
            );
        }

        if (senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException(
                "A senha deve possuir no maximo 72 bytes"
            );
        }

        return passwordEncoder.encode(senha);
    }

    public boolean matches(String senha, String hash) {

        if (senha == null || senha.isBlank()) {
            return false;
        }

        if (hash == null || hash.isBlank()) {
            return false;
        }

        if (senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            return false;
        }

        return passwordEncoder.matches(senha, hash);
    }
}
