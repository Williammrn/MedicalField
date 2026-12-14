from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config.database import get_db

from app.security.dependencies import (
    autenticar,
    autenticar_socorrista
)

from app.schemas import (
    Pagination,
    PaginatedResponse,
    ProcedimentoCreate,
    ProcedimentoResponse,
    CorrecaoCreate,
    CorrecaoResponse
)

from app.services import (
    ProcedimentoService,
    CorrecaoService
)

from app.controllers.operations import executar_operacao


router = APIRouter(
    prefix="/atendimento",
    tags=["Registros"]
)


@router.post(
    "/{id}/procedimento",
    response_model=ProcedimentoResponse,
    status_code=201
)
def registrar_procedimento(
    id: UUID,
    dados: ProcedimentoCreate,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):
    return executar_operacao(
        db,
        lambda: ProcedimentoService(db).registrar(
            id, dados, auth.identidade
        )
    )


@router.get(
    "/{id}/procedimentos",
    response_model=PaginatedResponse[ProcedimentoResponse]
)
def listar_procedimentos(
    id: UUID,
    paginacao: Pagination = Depends(),
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return ProcedimentoService(db).listar(
        id, paginacao, auth.identidade
    )


@router.post(
    "/{id}/correcao",
    response_model=CorrecaoResponse,
    status_code=201
)
def registrar_correcao(
    id: UUID,
    dados: CorrecaoCreate,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):
    return executar_operacao(
        db,
        lambda: CorrecaoService(db).registrar(
            id, dados, auth.identidade
        ),
        "CORRECAO_REGISTRADA"
    )


@router.get(
    "/{id}/correcoes",
    response_model=PaginatedResponse[CorrecaoResponse]
)
def listar_correcoes(
    id: UUID,
    paginacao: Pagination = Depends(),
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return CorrecaoService(db).listar(
        id, paginacao, auth.identidade
    )
