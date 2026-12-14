package com.medicalfield.auth.security;

import org.springframework.core.convert.converter.Converter;

import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
public class JwtAuthenticationConverter
        implements Converter<Jwt, AbstractAuthenticationToken> {

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {

        String perfil = jwt.getClaimAsString("perfil");
        String tipoToken = jwt.getClaimAsString("token_type");

        if (!"access".equals(tipoToken)) {
            throw new InvalidBearerTokenException(
                "Tipo de token invalido"
            );
        }

        if (!"ADMIN".equals(perfil)
                && !"SOCORRISTA".equals(perfil)) {

            throw new InvalidBearerTokenException(
                "Perfil invalido"
            );
        }

        if (jwt.getExpiresAt() == null) {
            throw new InvalidBearerTokenException(
                "Token sem expiracao"
            );
        }

        try {
            UUID.fromString(jwt.getSubject());
            UUID.fromString(
                jwt.getClaimAsString("sessao_id")
            );
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new InvalidBearerTokenException(
                "Identificacao invalida"
            );
        }

        List<SimpleGrantedAuthority> authorities = List.of(
            new SimpleGrantedAuthority("ROLE_" + perfil)
        );

        return new JwtAuthenticationToken(
            jwt,
            authorities,
            jwt.getSubject()
        );
    }
}
