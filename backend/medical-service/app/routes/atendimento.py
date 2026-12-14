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
    AtendimentoCreate,
    AtendimentoUpdate,
    AtendimentoFinalizar,
    AtendimentoResponse
)

from app.services import AtendimentoService
from app.controllers.operations import executar_operacao


router = APIRouter(tags=["Atendimentos"])


@router.get(
    "/atendimento",
    response_model=PaginatedResponse[AtendimentoResponse]
)
def listar(
    paginacao: Pagination = Depends(),
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return AtendimentoService(db).listar(
        paginacao, auth.identidade
    )


@router.get(
    "/prontuario/{id}/atendimentos",
    response_model=PaginatedResponse[AtendimentoResponse]
)
def listar_por_prontuario(
    id: UUID,
    paginacao: Pagination = Depends(),
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return AtendimentoService(db).listar(
        paginacao, auth.identidade, id
    )


@router.get(
    "/atendimento/{id}",
    response_model=AtendimentoResponse
)
def buscar(
    id: UUID,
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return AtendimentoService(db).buscar_por_id(
        id, auth.identidade
    )


@router.post(
    "/atendimento",
    response_model=AtendimentoResponse,
    status_code=201
)
def criar(
    dados: AtendimentoCreate,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):
    return executar_operacao(
        db,
        lambda: AtendimentoService(db).criar(
            dados, auth.identidade
        ),
        "ATENDIMENTO_CRIADO"
    )


@router.patch(
    "/atendimento/{id}",
    response_model=AtendimentoResponse
)
def atualizar(
    id: UUID,
    dados: AtendimentoUpdate,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):
    return executar_operacao(
        db,
        lambda: AtendimentoService(db).atualizar(
            id, dados, auth.identidade
        ),
        "ATENDIMENTO_ATUALIZADO"
    )


@router.post(
    "/atendimento/{id}/finalizar",
    response_model=AtendimentoResponse
)
def finalizar(
    id: UUID,
    dados: AtendimentoFinalizar,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):
    return executar_operacao(
        db,
        lambda: AtendimentoService(db).finalizar(
            id, dados, auth.identidade
        ),
        "ATENDIMENTO_FINALIZADO"
    )
