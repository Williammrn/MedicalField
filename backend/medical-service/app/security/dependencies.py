from dataclasses import dataclass
from uuid import UUID

from fastapi import Depends, Request
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from app.security.identity import Identity
from app.security.jwt_service import JWTService
from app.adapters.auth_service import AuthServiceAdapter
from app.security.permissions import (
    exigir_admin,
    exigir_dispositivo
)

from app.utils.errors import AppError


bearer = HTTPBearer(auto_error=False)

jwt_service = JWTService()
auth_service = AuthServiceAdapter()


@dataclass(frozen=True)
class AuthContext:

    identidade: Identity
    token: str


def autenticar(
    request: Request,
    credenciais: HTTPAuthorizationCredentials = Depends(bearer)
):

    if credenciais is None:
        raise AppError(
            "Token obrigatorio",
            401,
            "TOKEN_REQUIRED"
        )

    token = credenciais.credentials

    identidade = jwt_service.validar(token)

    auth_service.validar_sessao(token)

    dispositivo = request.headers.get("X-Device-ID")

    if dispositivo is not None:

        try:
            dispositivo = UUID(dispositivo)

        except ValueError:
            raise AppError(
                "Dispositivo invalido",
                400,
                "INVALID_DEVICE"
            )

        if dispositivo != identidade.dispositivo_id:
            raise AppError(
                "Dispositivo nao autorizado",
                403,
                "DEVICE_MISMATCH"
            )

    request.state.identidade = identidade

    return AuthContext(
        identidade=identidade,
        token=token
    )


def autenticar_admin(
    auth: AuthContext = Depends(autenticar)
):

    exigir_admin(auth.identidade)

    return auth


def autenticar_dispositivo(
    auth: AuthContext = Depends(autenticar)
):

    exigir_dispositivo(auth.identidade)

    return auth


from app.security.permissions import exigir_socorrista


def autenticar_socorrista(
    auth: AuthContext = Depends(autenticar)
):

    exigir_socorrista(auth.identidade)

    return auth
