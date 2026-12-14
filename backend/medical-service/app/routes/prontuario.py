from uuid import UUID

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.security.dependencies import (
    autenticar,
    autenticar_socorrista
)

from app.schemas import (
    Pagination,
    PaginatedResponse,
    ProntuarioCreate,
    ProntuarioResponse
)

from app.services import ProntuarioService
from app.controllers.operations import executar_operacao


router = APIRouter(
    prefix="/prontuario",
    tags=["Prontuarios"]
)


@router.get(
    "",
    response_model=PaginatedResponse[ProntuarioResponse]
)
def listar(
    paginacao: Pagination = Depends(),
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return ProntuarioService(db).listar(
        paginacao, auth.identidade
    )


@router.get(
    "/pessoa/{pessoa_id}",
    response_model=ProntuarioResponse
)
def buscar_por_pessoa(
    pessoa_id: UUID,
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return ProntuarioService(db).buscar_por_pessoa(
        pessoa_id, auth.identidade
    )


@router.get(
    "/{id}",
    response_model=ProntuarioResponse
)
def buscar(
    id: UUID,
    db: Session = Depends(get_db),
    auth=Depends(autenticar)
):
    return ProntuarioService(db).buscar_por_id(
        id, auth.identidade
    )


@router.post(
    "",
    response_model=ProntuarioResponse,
    status_code=201
)
def criar(
    dados: ProntuarioCreate,
    response: Response,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):

    prontuario, criado = executar_operacao(
        db,
        lambda: ProntuarioService(db).criar(
            dados, auth.token
        )
    )

    response.status_code = 201 if criado else 200

    return prontuario
