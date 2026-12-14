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
    MedicamentoResponse,
    MedicamentoAdministradoCreate,
    MedicamentoAdministradoResponse
)

from app.services import MedicamentoService
from app.controllers.operations import executar_operacao


router = APIRouter(tags=["Medicamentos"])


@router.get(
    "/medicamento",
    response_model=PaginatedResponse[MedicamentoResponse]
)
def listar(
    paginacao: Pagination = Depends(),
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return MedicamentoService(db).listar(paginacao)


@router.get(
    "/medicamento/{id}",
    response_model=MedicamentoResponse
)
def buscar(
    id: UUID,
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return MedicamentoService(db).buscar_por_id(id)


@router.post(
    "/atendimento/{id}/medicamento",
    response_model=MedicamentoAdministradoResponse,
    status_code=201
)
def registrar(
    id: UUID,
    dados: MedicamentoAdministradoCreate,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):
    return executar_operacao(
        db,
        lambda: MedicamentoService(db).registrar(
            id, dados, auth.identidade
        )
    )


@router.get(
    "/atendimento/{id}/medicamentos",
    response_model=PaginatedResponse[
        MedicamentoAdministradoResponse
    ]
)
def listar_administrados(
    id: UUID,
    paginacao: Pagination = Depends(),
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return MedicamentoService(db).listar_administrados(
        id, paginacao, auth.identidade
    )
