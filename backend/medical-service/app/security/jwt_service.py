from functools import lru_cache
from uuid import UUID

import jwt

from cryptography.hazmat.primitives.serialization import (
    load_pem_public_key
)

from cryptography.hazmat.primitives.asymmetric.rsa import (
    RSAPublicKey
)

from app.config.settings import settings
from app.security.identity import Identity
from app.utils.errors import AppError


@lru_cache
def carregar_chave_publica():

    chave = load_pem_public_key(
        settings.jwt_public_key_path.read_bytes()
    )

    if not isinstance(chave, RSAPublicKey):
        raise RuntimeError("Chave RSA invalida")

    return chave


class JWTService:

    def validar(self, token):

        chave = carregar_chave_publica()

        try:

            payload = jwt.decode(
                token,
                chave,
                algorithms=["RS256"],
                issuer=settings.jwt_issuer,
                audience=settings.jwt_audience,
                leeway=5,
                options={
                    "require": [
                        "exp", "iat", "sub",
                        "iss", "aud", "jti",
                        "sessao_id", "token_type",
                        "perfil"
                    ]
                }
            )

            if payload["token_type"] != "access":
                raise ValueError("Tipo de token invalido")

            perfil = payload["perfil"]

            if perfil not in ("ADMIN", "SOCORRISTA"):
                raise ValueError("Perfil invalido")

            profissional_id = UUID(payload["sub"])
            sessao_id = UUID(payload["sessao_id"])

            dispositivo_id = payload.get("dispositivo_id")

            if dispositivo_id is not None:
                dispositivo_id = UUID(dispositivo_id)

            if perfil == "SOCORRISTA" and dispositivo_id is None:
                raise ValueError("Dispositivo obrigatorio")

            return Identity(
                profissional_id=profissional_id,
                sessao_id=sessao_id,
                perfil=perfil,
                dispositivo_id=dispositivo_id
            )

        except jwt.ExpiredSignatureError:
            raise AppError(
                "Token expirado",
                401,
                "TOKEN_EXPIRED"
            )

        except (jwt.InvalidTokenError, ValueError, TypeError,
                AttributeError, KeyError):
            raise AppError(
                "Token invalido",
                401,
                "INVALID_TOKEN"
            )
