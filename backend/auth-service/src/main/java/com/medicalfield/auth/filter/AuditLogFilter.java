package com.medicalfield.auth.filter;

import com.medicalfield.auth.service.AuditAdminService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerMapping;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

public class AuditLogFilter extends OncePerRequestFilter {

    private static final Logger logger =
        LoggerFactory.getLogger(AuditLogFilter.class);

    private final AuditAdminService auditService;

    public AuditLogFilter(AuditAdminService auditService) {
        this.auditService = auditService;
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {

        long inicio = System.nanoTime();

        boolean falha = false;

        try {

            filterChain.doFilter(request, response);

        } catch (
            ServletException | IOException | RuntimeException e
        ) {

            falha = true;
            throw e;

        } finally {

            long tempo = TimeUnit.NANOSECONDS.toMillis(
                System.nanoTime() - inicio
            );

            UUID profissionalId = obterProfissionalId();

            String ip = request.getRemoteAddr();

            String metodo = request.getMethod();

            Object pattern = request.getAttribute(
                HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE
            );

            String rota = pattern != null
                ? pattern.toString()
                : obterRotaSegura(request);

            int status = falha
                ? 500
                : response.getStatus();

            try {

                auditService.registrar(
                    ip,
                    profissionalId,
                    metodo,
                    rota,
                    status,
                    tempo
                );

            } catch (Exception e) {

                logger.warn(
                    "Falha ao registrar auditoria: {}",
                    e.getClass().getSimpleName()
                );
            }
        }
    }

    private UUID obterProfissionalId() {

        Authentication auth = SecurityContextHolder
            .getContext()
            .getAuthentication();

        if (auth == null || !auth.isAuthenticated()) {
            return null;
        }

        try {

            return UUID.fromString(auth.getName());

        } catch (IllegalArgumentException e) {

            return null;
        }
    }

    private String obterRotaSegura(
        HttpServletRequest request
    ) {

        String rota = request.getServletPath();

        if (rota.equals("/auth/login") ||
            rota.equals("/auth/refresh") ||
            rota.equals("/auth/me") ||
            rota.equals("/auth/logout") ||
            rota.equals("/actuator/health") ||
            rota.equals("/profissional") ||
            rota.equals("/dispositivo") ||
            rota.equals("/log")) {

            return rota;
        }

        return "/rota-nao-identificada";
    }
}
