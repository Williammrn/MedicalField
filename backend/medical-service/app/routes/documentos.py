from uuid import UUID

from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.security.dependencies import autenticar_admin

from app.schemas import (
    Pagination,
    PaginatedResponse,
    DocumentoResponse,
    EnvioEmailCreate,
    EnvioEmailResponse
)

from app.services import (
    DocumentoService,
    EnvioEmailService
)


router = APIRouter(tags=["Documentos"])


@router.post(
    "/atendimento/{id}/pdf",
    response_model=DocumentoResponse,
    status_code=201
)
def gerar_pdf(
    id: UUID,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_admin)
):

    return DocumentoService(db).gerar(
        id,
        auth.identidade,
        auth.token
    )


@router.get("/documento/{id}/download")
def download(
    id: UUID,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_admin)
):

    arquivo = DocumentoService(db).obter_arquivo(
        id,
        auth.identidade
    )

    return FileResponse(
        path=arquivo,
        media_type="application/pdf",
        filename="atendimento.pdf",
        headers={"Cache-Control": "no-store"}
    )


@router.post(
    "/documento/{id}/email",
    response_model=EnvioEmailResponse,
    status_code=201
)
def enviar_email(
    id: UUID,
    dados: EnvioEmailCreate,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_admin)
):

    return EnvioEmailService(db).enviar(
        id,
        dados,
        auth.identidade
    )


@router.get(
    "/documento/{id}/envios",
    response_model=PaginatedResponse[EnvioEmailResponse]
)
def listar_envios(
    id: UUID,
    paginacao: Pagination = Depends(),
    db: Session = Depends(get_db),
    auth=Depends(autenticar_admin)
):

    return EnvioEmailService(db).listar(
        id,
        paginacao,
        auth.identidade
    )
