import httpx

from app.config.settings import settings
from app.utils.errors import AppError


class AuthServiceAdapter:

    def validar_sessao(self, token):

        try:

            resposta = httpx.get(
                f"{settings.auth_service_url}/auth/me",
                headers={
                    "Authorization": f"Bearer {token}"
                },
                timeout=settings.http_timeout,
                follow_redirects=False
            )

        except httpx.RequestError:
            raise AppError(
                "Auth Service indisponivel",
                503,
                "AUTH_UNAVAILABLE"
            )

        if resposta.status_code in (401, 403):
            raise AppError(
                "Sessao invalida ou revogada",
                resposta.status_code,
                "INVALID_SESSION"
            )

        if resposta.status_code != 200:
            raise AppError(
                "Falha na validacao da sessao",
                502,
                "AUTH_ERROR"
            )
