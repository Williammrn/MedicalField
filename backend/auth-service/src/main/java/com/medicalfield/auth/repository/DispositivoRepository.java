package com.medicalfield.auth.repository;

import com.medicalfield.auth.model.Dispositivo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DispositivoRepository
        extends JpaRepository<Dispositivo, UUID> {

    Optional<Dispositivo> findByIdentificador(
        String identificador
    );

    boolean existsByIdentificador(
        String identificador
    );

    List<Dispositivo> findByAtivoTrue();

    List<Dispositivo> findByAtivoFalse();
}
