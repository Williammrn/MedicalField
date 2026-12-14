package com.medicalfield.auth.security;

import com.medicalfield.auth.model.Profissional;
import com.medicalfield.auth.model.Dispositivo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;
    private final JwtDecoder jwtDecoder;

    private final String issuer;
    private final String audience;
    private final long accessTokenExpiration;

    public JwtService(
        JwtEncoder jwtEncoder,
        JwtDecoder jwtDecoder,
        @Value("${jwt.issuer}") String issuer,
        @Value("${jwt.audience}") String audience,
        @Value("${jwt.access-token-expiration}")
        long accessTokenExpiration
    ) {
        this.jwtEncoder = jwtEncoder;
        this.jwtDecoder = jwtDecoder;
        this.issuer = issuer;
        this.audience = audience;
        this.accessTokenExpiration = accessTokenExpiration;
    }

    public String gerarAccessToken(
        Profissional profissional,
        Dispositivo dispositivo,
        UUID sessaoId
    ) {

        Instant agora = Instant.now();

        JwtClaimsSet.Builder claims = JwtClaimsSet.builder()
            .issuer(issuer)
            .audience(List.of(audience))
            .subject(profissional.getId().toString())
            .issuedAt(agora)
            .notBefore(agora)
            .expiresAt(
                agora.plusSeconds(accessTokenExpiration)
            )
            .id(UUID.randomUUID().toString())
            .claim("perfil", profissional.getPerfil().name())
            .claim("sessao_id", sessaoId.toString())
            .claim("token_type", "access");

        if (dispositivo != null) {
            claims.claim(
                "dispositivo_id",
                dispositivo.getId().toString()
            );
        }

        JwsHeader header = JwsHeader
            .with(SignatureAlgorithm.RS256)
            .type("JWT")
            .build();

        return jwtEncoder.encode(
            JwtEncoderParameters.from(
                header,
                claims.build()
            )
        ).getTokenValue();
    }

    public Jwt validarToken(String token) {
        return jwtDecoder.decode(token);
    }

    public long getAccessTokenExpiration() {
        return accessTokenExpiration;
    }
}
