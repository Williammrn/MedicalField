package com.medicalfield.auth.config;

import com.medicalfield.auth.security.JwtAuthenticationConverter;
import com.medicalfield.auth.filter.AuditLogFilter;
import com.medicalfield.auth.service.AuditAdminService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;

import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationConverter jwtConverter;

    private final AuditAdminService auditService;

    public SecurityConfig(
        JwtAuthenticationConverter jwtConverter,
        AuditAdminService auditService
    ) {
        this.jwtConverter = jwtConverter;
        this.auditService = auditService;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
        HttpSecurity http
    ) throws Exception {

        http
            .csrf(AbstractHttpConfigurer::disable)

            .formLogin(AbstractHttpConfigurer::disable)

            .httpBasic(AbstractHttpConfigurer::disable)

            .logout(AbstractHttpConfigurer::disable)

            .requestCache(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(
                    HttpMethod.POST,
                    "/auth/login"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.POST,
                    "/auth/refresh"
                ).permitAll()

                .requestMatchers(
                    "/profissional",
                    "/profissional/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    "/dispositivo",
                    "/dispositivo/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    "/log",
                    "/log/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    "/auth/me",
                    "/auth/logout"
                ).hasAnyRole("ADMIN", "SOCORRISTA")

                .requestMatchers(
                    HttpMethod.GET,
                    "/actuator/health"
                ).authenticated()

                .anyRequest().denyAll()
            )

            .oauth2ResourceServer(oauth2 ->
                oauth2.jwt(jwt ->
                    jwt.jwtAuthenticationConverter(
                        jwtConverter
                    )
                )
            )

            .addFilterBefore(
                new AuditLogFilter(auditService),
                BearerTokenAuthenticationFilter.class
            );

        return http.build();
    }
}
