import logging

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request

from fastapi.responses import JSONResponse

from starlette.concurrency import run_in_threadpool

from app.config.settings import settings

from app.config.database import (
    connect_database,
    disconnect_database
)


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)

logger = logging.getLogger("medicalfield.medical")


@asynccontextmanager
async def lifespan(app: FastAPI):

    logger.info("Inicializando Medical Service")

    try:

        from app.security.jwt_service import carregar_chave_publica

        carregar_chave_publica()

        logger.info("Chave publica RSA carregada")

        await run_in_threadpool(connect_database)

        logger.info("PostgreSQL conectado")

        settings.medical_storage_path.mkdir(
            parents=True,
            exist_ok=True
        )

        (
            settings.medical_storage_path / "documents"
        ).mkdir(
            parents=True,
            exist_ok=True
        )

        (
            settings.medical_storage_path / "temp"
        ).mkdir(
            parents=True,
            exist_ok=True
        )

        logger.info("Medical Service inicializado")

        yield

    finally:

        await run_in_threadpool(disconnect_database)

        logger.info("Medical Service encerrado")


app = FastAPI(

    title=settings.app_name,

    version=settings.app_version,

    description=(
        "API de prontuarios, atendimentos, "
        "documentos e sincronizacao do MedicalField"
    ),

    lifespan=lifespan,

    docs_url=None,

    redoc_url=None,

    openapi_url=None
)


@app.middleware("http")
async def security_headers(
    request: Request,
    call_next
):

    response = await call_next(request)

    response.headers["Cache-Control"] = "no-store"

    response.headers["X-Content-Type-Options"] = "nosniff"

    response.headers["X-Frame-Options"] = "DENY"

    return response


@app.exception_handler(Exception)
async def internal_error_handler(
    request: Request,
    exc: Exception
):

    logger.error(
        "Erro interno: %s",
        type(exc).__name__
    )

    return JSONResponse(
        status_code=500,
        headers={
            "Cache-Control": "no-store"
        },
        content={
            "status": 500,
            "codigo": "INTERNAL_ERROR",
            "mensagem": "Erro interno do servidor"
        }
    )


# As rotas serao registradas posteriormente.


from app.utils.exception_handlers import (
    registrar_exception_handlers
)

registrar_exception_handlers(app)


from app.middlewares.audit import AuditMiddleware

app.add_middleware(AuditMiddleware)


from app.routes import router

app.include_router(router)
