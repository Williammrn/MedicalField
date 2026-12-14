from typing import Annotated

from fastapi import APIRouter, Depends, Response, Query
from sqlalchemy.orm import Session

from app.config.database import get_db

from app.security.dependencies import (
    autenticar_admin,
    autenticar_dispositivo
)

from app.schemas import (
    AuditLogFilter,
    AuditLogResponse,
    ClientAuditLogCreate,
    ClientAuditLogResponse,
    PaginatedResponse
)

from app.services import (
    AuditLogService,
    ClientAuditLogService
)

from app.controllers.operations import executar_operacao


router = APIRouter(
    prefix="/log",
    tags=["Auditoria"]
)


@router.get(
    "",
    response_model=PaginatedResponse[AuditLogResponse]
)
def listar(
    filtros: Annotated[AuditLogFilter, Query()],
    db: Session = Depends(get_db),
    auth=Depends(autenticar_admin)
):
    return AuditLogService(db).listar(
        filtros, auth.identidade
    )


@router.post(
    "",
    response_model=ClientAuditLogResponse,
    status_code=201
)
def registrar(
    dados: ClientAuditLogCreate,
    response: Response,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_dispositivo)
):

    resultado = executar_operacao(
        db,
        lambda: ClientAuditLogService(db).registrar(
            dados, auth.identidade
        )
    )

    if resultado["repetido"]:
        response.status_code = 200

    return resultado


from app.schemas.audit_log import ClientAuditLogListResponse
from app.schemas.common import Pagination


@router.get(
    "/client",
    response_model=PaginatedResponse[
        ClientAuditLogListResponse
    ]
)
def listar_cliente(
    filtros: Annotated[Pagination, Query()],
    db: Session = Depends(get_db),
    auth=Depends(autenticar_admin)
):

    return ClientAuditLogService(db).listar(
        filtros,
        auth.identidade
    )
