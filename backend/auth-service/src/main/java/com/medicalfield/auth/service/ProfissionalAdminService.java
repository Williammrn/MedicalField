package com.medicalfield.auth.service;

import org.springframework.stereotype.Service;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Service
public class ProfissionalAdminService {

    private final JdbcTemplate jdbc;

    private final BCryptPasswordEncoder encoder =
        new BCryptPasswordEncoder(12);

    private static final String CAMPOS = """
        id, nome, tipo_registro, numero_registro,
        uf, perfil, ativo, criado_em
        """;

    public ProfissionalAdminService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Map<String, Object> listar(int pagina, int limite) {

        if (pagina < 1 || limite < 1 || limite > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Paginacao invalida"
            );
        }

        long offset = (long) (pagina - 1) * limite;

        List<Map<String, Object>> dados = jdbc.queryForList(
            "SELECT " + CAMPOS +
            " FROM authentication.profissionais" +
            " ORDER BY nome, id LIMIT ? OFFSET ?",
            limite, offset
        );

        Long total = jdbc.queryForObject(
            "SELECT COUNT(*) FROM authentication.profissionais",
            Long.class
        );

        return Map.of(
            "dados", dados,
            "paginacao", Map.of(
                "pagina", pagina,
                "limite", limite,
                "total_registros", total,
                "total_paginas",
                (long) Math.ceil((double) total / limite)
            )
        );
    }

    public Map<String, Object> buscar(UUID id) {

        var dados = jdbc.queryForList(
            "SELECT " + CAMPOS +
            " FROM authentication.profissionais WHERE id = ?",
            id
        );

        if (dados.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Profissional nao encontrado"
            );
        }

        return dados.get(0);
    }

    public Map<String, Object> cadastrar(Map<String, String> dados) {

        String nome = dados.getOrDefault("nome", "").trim();

        String tipo = dados.getOrDefault("tipo_registro", "")
            .trim().toUpperCase(Locale.ROOT);

        String numero = dados.getOrDefault("numero_registro", "")
            .trim().toUpperCase(Locale.ROOT);

        String uf = dados.getOrDefault("uf", "")
            .trim().toUpperCase(Locale.ROOT);

        String senha = dados.getOrDefault("senha", "");

        if (nome.isBlank() || nome.length() > 150 ||
            numero.isBlank() || numero.length() > 30 ||
            senha.length() < 12 ||
            senha.getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Dados do profissional invalidos"
            );
        }

        if (!List.of("CRM", "COREN", "SOCORRISTA").contains(tipo)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Tipo de registro invalido"
            );
        }

        if (tipo.equals("SOCORRISTA")) {
            uf = "";
        } else if (!uf.matches("[A-Z]{2}")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "UF invalida"
            );
        }

        UUID id = UUID.randomUUID();

        try {

            jdbc.update("""
                INSERT INTO authentication.profissionais
                (
                    id, nome, tipo_registro,
                    numero_registro, uf,
                    senha_hash, perfil, ativo
                )
                VALUES (?, ?, ?, ?, ?, ?, 'SOCORRISTA', true)
                """,
                id, nome, tipo, numero,
                uf, encoder.encode(senha)
            );

        } catch (DuplicateKeyException e) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Profissional ja cadastrado"
            );
        }

        return buscar(id);
    }

    @org.springframework.transaction.annotation.Transactional
    public Map<String, Object> alterarAtivo(
        UUID id,
        boolean ativo
    ) {

        Map<String, Object> profissional = buscar(id);

        if ("ADMIN".equals(profissional.get("perfil"))) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Conta administrativa protegida"
            );
        }

        jdbc.update("""
            UPDATE authentication.profissionais
            SET ativo = ?
            WHERE id = ?
            """,
            ativo,
            id
        );

        if (!ativo) {

            jdbc.update("""
                UPDATE authentication.sessoes
                SET revogada_em = NOW()
                WHERE profissional_id = ?
                AND revogada_em IS NULL
                """,
                id
            );
        }

        return buscar(id);
    }

}
