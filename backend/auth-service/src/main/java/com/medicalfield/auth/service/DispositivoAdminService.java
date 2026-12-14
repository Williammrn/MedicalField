package com.medicalfield.auth.service;

import org.springframework.stereotype.Service;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
public class DispositivoAdminService {

    private final JdbcTemplate jdbc;

    public DispositivoAdminService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Map<String, Object> listar(
        int pagina,
        int limite
    ) {

        if (pagina < 1 || limite < 1 || limite > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Paginacao invalida"
            );
        }

        long offset = (long) (pagina - 1) * limite;

        var dados = jdbc.queryForList("""
            SELECT
                id, nome, identificador,
                ativo, criado_em, ultimo_acesso
            FROM authentication.dispositivos
            ORDER BY nome, id
            LIMIT ? OFFSET ?
            """,
            limite, offset
        );

        Long total = jdbc.queryForObject("""
            SELECT COUNT(*)
            FROM authentication.dispositivos
            """,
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

        var dados = jdbc.queryForList("""
            SELECT
                id, nome, identificador,
                ativo, criado_em, ultimo_acesso
            FROM authentication.dispositivos
            WHERE id = ?
            """,
            id
        );

        if (dados.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Dispositivo nao encontrado"
            );
        }

        return dados.get(0);
    }

    public Map<String, Object> cadastrar(
        String nome,
        String identificador
    ) {

        if (nome == null || nome.isBlank() ||
            nome.length() > 100 ||
            identificador == null ||
            !identificador.matches("[A-Za-z0-9_-]{1,150}")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Dados do dispositivo invalidos"
            );
        }

        UUID id = UUID.randomUUID();

        try {

            jdbc.update("""
                INSERT INTO authentication.dispositivos
                (id, nome, identificador, ativo)
                VALUES (?, ?, ?, true)
                """,
                id,
                nome.trim(),
                identificador
            );

        } catch (DuplicateKeyException e) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Dispositivo ja cadastrado"
            );
        }

        return buscar(id);
    }

    @Transactional
    public Map<String, Object> alterarAtivo(
        UUID id,
        boolean ativo
    ) {

        buscar(id);

        jdbc.update("""
            UPDATE authentication.dispositivos
            SET ativo = ?
            WHERE id = ?
            """,
            ativo, id
        );

        if (!ativo) {

            jdbc.update("""
                UPDATE authentication.sessoes
                SET revogada_em = NOW()
                WHERE dispositivo_id = ?
                AND revogada_em IS NULL
                """,
                id
            );
        }

        return buscar(id);
    }
}
