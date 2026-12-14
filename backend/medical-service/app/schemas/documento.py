from uuid import UUID
from datetime import datetime

from app.schemas.common import OutputSchema


class DocumentoResponse(OutputSchema):
    id: UUID
    atendimento_id: UUID
    profissional_id: UUID

    hash_sha256: str
    versao: int
    gerado_em: datetime
