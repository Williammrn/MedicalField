from uuid import UUID

from pydantic import Field, AwareDatetime

from app.schemas.common import InputSchema, OutputSchema


class ProcedimentoCreate(InputSchema):
    id: UUID | None = None

    descricao: str = Field(
        min_length=1, max_length=5000
    )

    data_hora: AwareDatetime

    observacoes: str | None = Field(
        None, max_length=2000
    )


class ProcedimentoResponse(
    ProcedimentoCreate, OutputSchema
):
    id: UUID
    atendimento_id: UUID
