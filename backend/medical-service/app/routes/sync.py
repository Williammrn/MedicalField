from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.security.dependencies import autenticar_socorrista

from app.schemas import (
    SyncPush,
    SyncPushResponse,
    SyncPull,
    SyncPullResponse
)

from app.services.sync import SyncService


router = APIRouter(
    prefix="/sync",
    tags=["Sincronizacao"]
)


@router.post(
    "/push",
    response_model=SyncPushResponse
)
def push(
    dados: SyncPush,
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):

    return SyncService(db).push(
        dados,
        auth.identidade,
        auth.token
    )


@router.get(
    "/pull",
    response_model=SyncPullResponse
)
def pull(
    dados: Annotated[SyncPull, Query()],
    db: Session = Depends(get_db),
    auth=Depends(autenticar_socorrista)
):

    return SyncService(db).pull(
        dados,
        auth.identidade
    )
