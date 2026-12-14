package com.medicalfield.auth.repository;

import com.medicalfield.auth.model.Profissional;
import com.medicalfield.auth.model.TipoRegistro;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProfissionalRepository
        extends JpaRepository<Profissional, UUID> {

    Optional<Profissional> findByTipoRegistroAndNumeroRegistroAndUf(
        TipoRegistro tipoRegistro,
        String numeroRegistro,
        String uf
    );

    boolean existsByTipoRegistroAndNumeroRegistroAndUf(
        TipoRegistro tipoRegistro,
        String numeroRegistro,
        String uf
    );

    List<Profissional> findByAtivoTrue();

    List<Profissional> findByAtivoFalse();

    List<Profissional> findByNomeContainingIgnoreCase(String nome);
}
