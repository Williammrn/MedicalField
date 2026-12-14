from uuid import UUID
from datetime import datetime

from app.schemas.common import InputSchema, OutputSchema


class ProntuarioCreate(InputSchema):
    id: UUID | None = None
    pessoa_id: UUID


class ProntuarioResponse(OutputSchema):
    id: UUID
    pessoa_id: UUID
    criado_em: datetime
