package com.medicalfield.auth.controller;

import com.medicalfield.auth.service.ProfissionalAdminService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/profissional")
public class ProfissionalAdminController {

    private final ProfissionalAdminService service;

    public ProfissionalAdminController(
        ProfissionalAdminService service
    ) {
        this.service = service;
    }

    private void verificarAdmin(Authentication auth) {

        if (auth == null || !auth.isAuthenticated() ||
            auth.getAuthorities().stream().noneMatch(
                a -> a.getAuthority().equals("ROLE_ADMIN")
            )) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN
            );
        }
    }

    @GetMapping
    public Map<String, Object> listar(
        Authentication auth,
        @RequestParam(defaultValue = "1") int pagina,
        @RequestParam(defaultValue = "20") int limite
    ) {
        verificarAdmin(auth);
        return service.listar(pagina, limite);
    }

    @GetMapping("/{id}")
    public Map<String, Object> buscar(
        Authentication auth,
        @PathVariable UUID id
    ) {
        verificarAdmin(auth);
        return service.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> cadastrar(
        Authentication auth,
        @RequestBody Map<String, String> dados
    ) {
        verificarAdmin(auth);

        if (dados.containsValue(null)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Campos invalidos"
            );
        }

        return service.cadastrar(dados);
    }

    @PatchMapping("/{id}/ativo")
    public Map<String, Object> alterarAtivo(
        Authentication auth,
        @PathVariable UUID id,
        @RequestBody Map<String, Object> dados
    ) {

        verificarAdmin(auth);

        if (!(dados.get("ativo") instanceof Boolean ativo)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe um valor booleano para ativo"
            );
        }

        return service.alterarAtivo(id, ativo);
    }

}
