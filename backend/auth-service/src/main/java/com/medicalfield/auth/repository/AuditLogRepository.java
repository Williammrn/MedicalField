package com.medicalfield.auth.repository;

import com.medicalfield.auth.model.AuditLog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.UUID;

@Repository
public interface AuditLogRepository
        extends JpaRepository<AuditLog, UUID> {

    Page<AuditLog> findByProfissionalId(
        UUID profissionalId,
        Pageable pageable
    );

    Page<AuditLog> findByMetodoHttp(
        String metodoHttp,
        Pageable pageable
    );

    Page<AuditLog> findByStatusHttp(
        int statusHttp,
        Pageable pageable
    );

    Page<AuditLog> findByDataHoraBetween(
        Instant inicio,
        Instant fim,
        Pageable pageable
    );

    Page<AuditLog> findAllByOrderByDataHoraDesc(
        Pageable pageable
    );
}
