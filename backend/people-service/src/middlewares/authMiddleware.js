const fs = require('fs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const env = require('../config/env');
const AppError = require('../utils/AppError');

const publicKey = crypto.createPublicKey(
    fs.readFileSync(env.jwt.publicKeyPath)
);

const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value) {
    return typeof value === 'string' &&
        uuidRegex.test(value);
}

function authMiddleware(req, res, next) {

    const authorization = req.headers.authorization;

    if (!authorization) {
        return next(new AppError(
            'Token de autenticacao obrigatorio',
            401,
            'TOKEN_REQUIRED'
        ));
    }

    const match = authorization.match(
        /^Bearer ([^\s]+)$/i
    );

    if (!match) {
        return next(new AppError(
            'Formato de autenticacao invalido',
            401,
            'INVALID_AUTHORIZATION'
        ));
    }

    try {

        const payload = jwt.verify(
            match[1],
            publicKey,
            {
                algorithms: ['RS256'],
                issuer: env.jwt.issuer,
                audience: env.jwt.audience,
                clockTolerance: 5
            }
        );

        if (
            typeof payload !== 'object' ||
            payload.token_type !== 'access' ||
            !Number.isFinite(payload.exp) ||
            !Number.isFinite(payload.iat) ||
            !isUuid(payload.sub) ||
            !isUuid(payload.sessao_id) ||
            !['ADMIN', 'SOCORRISTA'].includes(
                payload.perfil
            )
        ) {
            throw new Error('Claims invalidas');
        }

        if (
            payload.dispositivo_id !== undefined &&
            !isUuid(payload.dispositivo_id)
        ) {
            throw new Error('Dispositivo invalido');
        }

        if (
            payload.perfil === 'SOCORRISTA' &&
            !payload.dispositivo_id
        ) {
            throw new Error('Dispositivo obrigatorio');
        }

        req.auth = Object.freeze({

            profissional_id: payload.sub,

            perfil: payload.perfil,

            sessao_id: payload.sessao_id,

            dispositivo_id:
                payload.dispositivo_id || null,

            token_id: payload.jti,

            expira_em: payload.exp
        });

        return next();

    } catch (error) {

        if (error.name === 'TokenExpiredError') {
            return next(new AppError(
                'Token expirado',
                401,
                'TOKEN_EXPIRED'
            ));
        }

        return next(new AppError(
            'Token invalido',
            401,
            'INVALID_TOKEN'
        ));
    }
}

module.exports = authMiddleware;
