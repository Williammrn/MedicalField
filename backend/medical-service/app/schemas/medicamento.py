from uuid import UUID
from datetime import datetime

from app.schemas.common import OutputSchema


class MedicamentoResponse(OutputSchema):
    id: UUID
    nome: str
    descricao: str | None
    ativo: bool
    criado_em: datetime
    atualizado_em: datetime
