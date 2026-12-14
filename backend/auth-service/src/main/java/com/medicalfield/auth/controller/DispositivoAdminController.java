package com.medicalfield.auth.controller;

import com.medicalfield.auth.service.DispositivoAdminService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/dispositivo")
@PreAuthorize("hasRole('ADMIN')")
public class DispositivoAdminController {

    private final DispositivoAdminService service;

    public DispositivoAdminController(
        DispositivoAdminService service
    ) {
        this.service = service;
    }

    public record CadastroRequest(
        String nome,
        String identificador
    ) {}

    @GetMapping
    public Map<String, Object> listar(
        @RequestParam(defaultValue = "1") int pagina,
        @RequestParam(defaultValue = "20") int limite
    ) {

        return service.listar(pagina, limite);
    }

    @GetMapping("/{id}")
    public Map<String, Object> buscar(
        @PathVariable UUID id
    ) {

        return service.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> cadastrar(
        @RequestBody CadastroRequest dados
    ) {

        return service.cadastrar(
            dados.nome(),
            dados.identificador()
        );
    }

    @PatchMapping("/{id}/ativo")
    public Map<String, Object> alterarAtivo(
        @PathVariable UUID id,
        @RequestBody Map<String, Object> dados
    ) {

        if (!(dados.get("ativo") instanceof Boolean ativo)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe um valor booleano"
            );
        }

        return service.alterarAtivo(id, ativo);
    }
}
