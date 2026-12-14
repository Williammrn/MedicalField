package com.medicalfield.auth.repository;

import com.medicalfield.auth.model.Sessao;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SessaoRepository
        extends JpaRepository<Sessao, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Sessao> findByRefreshTokenHash(
        String refreshTokenHash
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Sessao> findOneById(UUID id);

    List<Sessao> findByProfissional_Id(
        UUID profissionalId
    );

    List<Sessao> findByDispositivo_Id(
        UUID dispositivoId
    );

    List<Sessao>
        findByProfissional_IdAndRevogadaEmIsNullAndExpiraEmAfter(
            UUID profissionalId,
            Instant agora
        );

    List<Sessao> findByExpiraEmBefore(
        Instant agora
    );
}
