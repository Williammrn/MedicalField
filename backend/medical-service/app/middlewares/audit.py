import logging
import time

from datetime import datetime, timezone
from ipaddress import ip_address

from starlette.concurrency import run_in_threadpool

from app.config.database import SessionLocal
from app.services.auditoria import AuditLogService


logger = logging.getLogger("medicalfield.audit")


def persistir_log(dados):

    with SessionLocal() as db:

        try:
            AuditLogService(db).registrar(dados)
            db.commit()

        except Exception:
            db.rollback()
            raise


class AuditMiddleware:

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):

        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        inicio = time.perf_counter()
        data_hora = datetime.now(timezone.utc)
        status = 500

        async def send_wrapper(message):

            nonlocal status

            if message["type"] == "http.response.start":
                status = message["status"]

            await send(message)

        try:

            await self.app(scope, receive, send_wrapper)

        finally:

            try:

                cliente = scope.get("client")

                if not cliente:
                    raise ValueError("IP indisponivel")

                ip = str(ip_address(cliente[0]))

                identidade = scope.get("state", {}).get(
                    "identidade"
                )

                rota = getattr(
                    scope.get("route"),
                    "path",
                    "[ROTA_NAO_IDENTIFICADA]"
                )

                dados = {
                    "data_hora": data_hora,
                    "ip": ip,
                    "profissional_id": (
                        identidade.profissional_id
                        if identidade else None
                    ),
                    "metodo_http": scope["method"],
                    "rota": rota,
                    "status_http": status,
                    "tempo_processamento_ms": int(
                        (time.perf_counter() - inicio) * 1000
                    )
                }

                await run_in_threadpool(
                    persistir_log, dados
                )

            except Exception as exc:

                logger.error(
                    "Falha na auditoria: %s",
                    type(exc).__name__
                )
