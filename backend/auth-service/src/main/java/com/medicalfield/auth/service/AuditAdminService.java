package com.medicalfield.auth.service;

import org.springframework.stereotype.Service;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.Map;
import java.util.List;
import java.util.UUID;

@Service
public class AuditAdminService {

    private final JdbcTemplate jdbc;

    public AuditAdminService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public void registrar(
        String ip,
        UUID profissionalId,
        String metodo,
        String rota,
        int status,
        long tempo
    ) {

        jdbc.update("""
            INSERT INTO authentication.audit_logs
            (
                id,
                data_hora,
                ip,
                profissional_id,
                metodo_http,
                rota,
                status_http,
                tempo_processamento_ms
            )
            VALUES (?, NOW(), CAST(? AS inet), ?, ?, ?, ?, ?)
            """,
            UUID.randomUUID(),
            ip,
            profissionalId,
            metodo,
            rota,
            status,
            tempo
        );
    }

    public Map<String, Object> listar(int pagina, int limite) {

        if (pagina < 1 || limite < 1 || limite > 100) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Paginacao invalida"
            );
        }

        long offset = (long) (pagina - 1) * limite;

        List<Map<String, Object>> dados = jdbc.queryForList("""
            SELECT
                id,
                data_hora,
                host(ip) AS ip,
                profissional_id,
                metodo_http,
                rota,
                status_http,
                tempo_processamento_ms
            FROM authentication.audit_logs
            ORDER BY data_hora DESC, id DESC
            LIMIT ? OFFSET ?
            """,
            limite, offset
        );

        Long total = jdbc.queryForObject(
            "SELECT COUNT(*) FROM authentication.audit_logs",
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
}
