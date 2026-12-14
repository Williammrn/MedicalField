from fastapi import APIRouter

from app.routes.prontuario import router as prontuario
from app.routes.atendimento import router as atendimento
from app.routes.medicamento import router as medicamento
from app.routes.registros import router as registros
from app.routes.auditoria import router as auditoria


router = APIRouter()

for modulo in (
    prontuario,
    atendimento,
    medicamento,
    registros,
    auditoria
):
    router.include_router(modulo)

from app.routes.documentos import router as documentos

router.include_router(documentos)

from app.routes.sync import router as sync

router.include_router(sync)
