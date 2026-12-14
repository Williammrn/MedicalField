package com.medicalfield.auth.controller;

import com.medicalfield.auth.dto.LoginRequest;
import com.medicalfield.auth.dto.LoginResponse;
import com.medicalfield.auth.dto.RefreshTokenRequest;
import com.medicalfield.auth.dto.ProfissionalResponse;

import com.medicalfield.auth.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // LOGIN

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
        @Valid @RequestBody LoginRequest request
    ) {

        LoginResponse response =
            authService.login(request);

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(response);
    }

    // REFRESH TOKEN

    @PostMapping("/refresh")
    public ResponseEntity<LoginResponse> refresh(
        @Valid @RequestBody RefreshTokenRequest request
    ) {

        LoginResponse response =
            authService.refresh(request);

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(response);
    }

    // LOGOUT

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
        @AuthenticationPrincipal Jwt jwt
    ) {

        authService.logout(jwt);

        return ResponseEntity.noContent().build();
    }

    // ME

    @GetMapping("/me")
    public ResponseEntity<ProfissionalResponse> me(
        @AuthenticationPrincipal Jwt jwt
    ) {

        ProfissionalResponse response =
            authService.me(jwt);

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(response);
    }
}
