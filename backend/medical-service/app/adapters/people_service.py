import httpx

from app.config.settings import settings
from app.utils.errors import AppError


class PeopleServiceAdapter:

    def buscar_pessoa(self, pessoa_id, token):

        try:
            resposta = httpx.get(
                f"{settings.people_service_url}/pessoa/{pessoa_id}",
                headers={
                    "Authorization": f"Bearer {token}"
                },
                timeout=settings.http_timeout,
                follow_redirects=False
            )

        except httpx.RequestError:
            raise AppError(
                "People Service indisponivel",
                503,
                "PEOPLE_UNAVAILABLE"
            )

        if resposta.status_code == 404:
            raise AppError(
                "Paciente nao encontrado",
                404,
                "PESSOA_NOT_FOUND"
            )

        if resposta.status_code in (401, 403):
            raise AppError(
                "Acesso ao paciente nao autorizado",
                resposta.status_code,
                "ACCESS_DENIED"
            )

        if resposta.status_code != 200:
            raise AppError(
                "Falha na consulta ao People Service",
                502,
                "PEOPLE_ERROR"
            )

        try:
            dados = resposta.json()

            if dados["id"] != str(pessoa_id):
                raise ValueError("Identificador incorreto")

            return dados

        except (ValueError, KeyError, TypeError):
            raise AppError(
                "Resposta invalida do People Service",
                502,
                "PEOPLE_INVALID_RESPONSE"
            )
