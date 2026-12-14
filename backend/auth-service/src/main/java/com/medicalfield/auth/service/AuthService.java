package com.medicalfield.auth.service;

import com.medicalfield.auth.dto.*;
import com.medicalfield.auth.model.*;
import com.medicalfield.auth.repository.*;
import com.medicalfield.auth.security.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.authentication.BadCredentialsException;

import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.oauth2.jwt.Jwt;

@Service
public class AuthService {

    private final ProfissionalRepository profissionalRepository;
    private final DispositivoRepository dispositivoRepository;
    private final SessaoRepository sessaoRepository;

    private final PasswordService passwordService;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    public AuthService(
        ProfissionalRepository profissionalRepository,
        DispositivoRepository dispositivoRepository,
        SessaoRepository sessaoRepository,
        PasswordService passwordService,
        JwtService jwtService,
        RefreshTokenService refreshTokenService
    ) {
        this.profissionalRepository = profissionalRepository;
        this.dispositivoRepository = dispositivoRepository;
        this.sessaoRepository = sessaoRepository;
        this.passwordService = passwordService;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }

    // LOGIN

    @Transactional
    public LoginResponse login(LoginRequest request) {

        String numeroRegistro =
            request.numeroRegistro().trim();

        String uf = request.uf() == null
            ? ""
            : request.uf().trim().toUpperCase(Locale.ROOT);

        Profissional profissional = profissionalRepository
            .findByTipoRegistroAndNumeroRegistroAndUf(
                request.tipoRegistro(),
                numeroRegistro,
                uf
            )
            .orElseThrow(() ->
                new BadCredentialsException(
                    "Credenciais invalidas"
                )
            );

        if (!profissional.isAtivo()
                || !passwordService.matches(
                    request.senha(),
                    profissional.getSenhaHash()
                )) {

            throw new BadCredentialsException(
                "Credenciais invalidas"
            );
        }

        Dispositivo dispositivo = null;

        String identificador =
            request.identificadorDispositivo();

        if (identificador != null
                && !identificador.isBlank()) {

            dispositivo = dispositivoRepository
                .findByIdentificador(identificador.trim())
                .orElseThrow(() ->
                    new BadCredentialsException(
                        "Dispositivo nao autorizado"
                    )
                );

            if (!dispositivo.isAtivo()) {

                throw new BadCredentialsException(
                    "Dispositivo nao autorizado"
                );
            }

            dispositivo.setUltimoAcesso(Instant.now());

            dispositivoRepository.save(dispositivo);

        } else if (profissional.getPerfil() != Perfil.ADMIN) {

            throw new BadCredentialsException(
                "Dispositivo obrigatorio"
            );
        }

        String refreshToken =
            refreshTokenService.gerarToken();

        Sessao sessao = new Sessao();

        sessao.setProfissional(profissional);
        sessao.setDispositivo(dispositivo);

        sessao.setRefreshTokenHash(
            refreshTokenService.gerarHash(refreshToken)
        );

        sessao.setExpiraEm(
            refreshTokenService.gerarDataExpiracao()
        );

        sessao = sessaoRepository.save(sessao);

        String accessToken = jwtService.gerarAccessToken(
            profissional,
            dispositivo,
            sessao.getId()
        );

        return new LoginResponse(
            accessToken,
            refreshToken,
            "Bearer",
            jwtService.getAccessTokenExpiration(),
            ProfissionalResponse.fromEntity(profissional),
            DispositivoResponse.fromEntity(dispositivo)
        );
    }

    // REFRESH TOKEN

    @Transactional
    public LoginResponse refresh(RefreshTokenRequest request) {

        String refreshToken = request.refreshToken();

        if (refreshToken == null || refreshToken.isBlank()) {

            throw new BadCredentialsException(
                "Refresh token invalido"
            );
        }

        String hash =
            refreshTokenService.gerarHash(refreshToken);

        Sessao sessao = sessaoRepository
            .findByRefreshTokenHash(hash)
            .orElseThrow(() ->
                new BadCredentialsException(
                    "Refresh token invalido"
                )
            );

        if (!sessao.isValida()) {

            throw new BadCredentialsException(
                "Sessao invalida ou expirada"
            );
        }

        Profissional profissional =
            sessao.getProfissional();

        if (!profissional.isAtivo()) {

            throw new BadCredentialsException(
                "Profissional inativo"
            );
        }

        Dispositivo dispositivo =
            sessao.getDispositivo();

        if (dispositivo == null
                && profissional.getPerfil() != Perfil.ADMIN) {

            throw new BadCredentialsException(
                "Dispositivo obrigatorio"
            );
        }

        if (dispositivo != null) {

            if (!dispositivo.isAtivo()) {

                throw new BadCredentialsException(
                    "Dispositivo inativo"
                );
            }

            dispositivo.setUltimoAcesso(Instant.now());

            dispositivoRepository.save(dispositivo);
        }

        // Rotacao do refresh token

        String novoRefreshToken =
            refreshTokenService.gerarToken();

        sessao.setRefreshTokenHash(
            refreshTokenService.gerarHash(
                novoRefreshToken
            )
        );

        sessaoRepository.save(sessao);

        // Geracao do novo access token

        String novoAccessToken =
            jwtService.gerarAccessToken(
                profissional,
                dispositivo,
                sessao.getId()
            );

        return new LoginResponse(
            novoAccessToken,
            novoRefreshToken,
            "Bearer",
            jwtService.getAccessTokenExpiration(),
            ProfissionalResponse.fromEntity(profissional),
            DispositivoResponse.fromEntity(dispositivo)
        );
    }

    // LOGOUT

    @Transactional
    public void logout(Jwt jwt) {

        UUID sessaoId = UUID.fromString(
            jwt.getClaimAsString("sessao_id")
        );

        Sessao sessao = sessaoRepository
            .findOneById(sessaoId)
            .orElseThrow(() ->
                new BadCredentialsException(
                    "Sessao invalida"
                )
            );

        validarIdentidadeSessao(jwt, sessao);

        if (sessao.getRevogadaEm() == null) {

            sessao.revogar();

            sessaoRepository.save(sessao);
        }
    }

    // ME

    @Transactional(readOnly = true)
    public ProfissionalResponse me(Jwt jwt) {

        UUID sessaoId = UUID.fromString(
            jwt.getClaimAsString("sessao_id")
        );

        Sessao sessao = sessaoRepository
            .findById(sessaoId)
            .orElseThrow(() ->
                new BadCredentialsException(
                    "Sessao invalida"
                )
            );

        validarIdentidadeSessao(jwt, sessao);

        if (!sessao.isValida()) {
            throw new BadCredentialsException(
                "Sessao invalida ou expirada"
            );
        }

        Profissional profissional =
            sessao.getProfissional();

        if (!profissional.isAtivo()) {
            throw new BadCredentialsException(
                "Profissional inativo"
            );
        }

        if (!profissional.getPerfil().name().equals(
                jwt.getClaimAsString("perfil"))) {

            throw new BadCredentialsException(
                "Perfil desatualizado"
            );
        }

        Dispositivo dispositivo =
            sessao.getDispositivo();

        if (dispositivo != null && !dispositivo.isAtivo()) {

            throw new BadCredentialsException(
                "Dispositivo inativo"
            );
        }

        if (dispositivo == null
                && profissional.getPerfil() != Perfil.ADMIN) {

            throw new BadCredentialsException(
                "Dispositivo obrigatorio"
            );
        }

        return ProfissionalResponse.fromEntity(
            profissional
        );
    }

    // VALIDACAO DA IDENTIDADE DA SESSAO

    private void validarIdentidadeSessao(
        Jwt jwt,
        Sessao sessao
    ) {

        UUID profissionalId =
            UUID.fromString(jwt.getSubject());

        if (!sessao.getProfissional().getId()
                .equals(profissionalId)) {

            throw new BadCredentialsException(
                "Sessao invalida"
            );
        }

        Dispositivo dispositivo =
            sessao.getDispositivo();

        String dispositivoToken =
            jwt.getClaimAsString("dispositivo_id");

        String dispositivoSessao = dispositivo == null
            ? null
            : dispositivo.getId().toString();

        if (!java.util.Objects.equals(
                dispositivoToken,
                dispositivoSessao)) {

            throw new BadCredentialsException(
                "Dispositivo invalido"
            );
        }
    }
}
