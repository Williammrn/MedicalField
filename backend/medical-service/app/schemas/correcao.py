from uuid import UUID
from datetime import datetime
from typing import Literal

from pydantic import Field, JsonValue

from app.schemas.common import InputSchema, OutputSchema


class CorrecaoCreate(InputSchema):
    id: UUID | None = None

    entidade: Literal[
        "atendimento",
        "medicamento_administrado",
        "procedimento"
    ]

    entidade_id: UUID

    campo_alterado: str = Field(
        min_length=1, max_length=100
    )

    valor_novo: JsonValue

    justificativa: str = Field(
        min_length=5, max_length=2000
    )

    versao_base: int = Field(ge=1)


class CorrecaoResponse(OutputSchema):
    id: UUID
    atendimento_id: UUID
    profissional_id: UUID

    entidade: str
    entidade_id: UUID
    campo_alterado: str

    valor_anterior: JsonValue
    valor_novo: JsonValue

    justificativa: str
    data_hora: datetime
