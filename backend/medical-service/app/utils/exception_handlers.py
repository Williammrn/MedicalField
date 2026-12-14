from datetime import datetime, timezone

from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from sqlalchemy.exc import IntegrityError, OperationalError
from pydantic import ValidationError

from app.utils.errors import AppError


def resposta_erro(status, codigo, mensagem, detalhes=None):

    headers = {
        "Cache-Control": "no-store"
    }

    if status == 401:
        headers["WWW-Authenticate"] = "Bearer"

    return JSONResponse(
        status_code=status,
        headers=headers,
        content={
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "status": status,
            "codigo": codigo,
            "mensagem": mensagem,
            "detalhes": detalhes
        }
    )


async def app_error_handler(request, exc):

    return resposta_erro(
        exc.status_code,
        exc.codigo,
        exc.mensagem
    )


async def validation_error_handler(request, exc):

    detalhes = [
        {
            "campo": ".".join(map(str, erro["loc"])),
            "codigo": erro["type"]
        }
        for erro in exc.errors()
    ]

    return resposta_erro(
        400,
        "VALIDATION_ERROR",
        "Dados invalidos",
        detalhes
    )


async def integrity_error_handler(request, exc):

    return resposta_erro(
        409,
        "DATABASE_CONFLICT",
        "Conflito de integridade no banco"
    )


async def database_error_handler(request, exc):

    return resposta_erro(
        503,
        "DATABASE_UNAVAILABLE",
        "Banco de dados indisponivel"
    )


def registrar_exception_handlers(app):

    app.add_exception_handler(
        AppError,
        app_error_handler
    )

    app.add_exception_handler(
        RequestValidationError,
        validation_error_handler
    )

    app.add_exception_handler(
        ValidationError,
        validation_error_handler
    )

    app.add_exception_handler(
        IntegrityError,
        integrity_error_handler
    )

    app.add_exception_handler(
        OperationalError,
        database_error_handler
    )
