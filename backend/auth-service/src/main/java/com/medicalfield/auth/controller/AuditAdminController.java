package com.medicalfield.auth.controller;

import com.medicalfield.auth.service.AuditAdminService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.Map;

@RestController
@RequestMapping("/log")
public class AuditAdminController {

    private final AuditAdminService service;

    public AuditAdminController(AuditAdminService service) {
        this.service = service;
    }

    @GetMapping
    public Map<String, Object> listar(
        Authentication auth,
        @RequestParam(defaultValue = "1") int pagina,
        @RequestParam(defaultValue = "20") int limite
    ) {

        if (auth == null || !auth.isAuthenticated() ||
            auth.getAuthorities().stream().noneMatch(
                a -> a.getAuthority().equals("ROLE_ADMIN")
            )) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN
            );
        }

        return service.listar(pagina, limite);
    }
}
