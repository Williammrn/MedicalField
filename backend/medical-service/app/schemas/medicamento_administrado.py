from uuid import UUID
from decimal import Decimal

from pydantic import Field, AwareDatetime

from app.schemas.common import InputSchema, OutputSchema


class MedicamentoAdministradoCreate(InputSchema):
    id: UUID | None = None
    medicamento_id: UUID

    dose: Decimal = Field(
        gt=0, max_digits=12, decimal_places=4
    )

    unidade: str = Field(min_length=1, max_length=30)
    via_administracao: str = Field(min_length=1, max_length=50)

    data_hora: AwareDatetime
    observacoes: str | None = Field(None, max_length=2000)


class MedicamentoAdministradoResponse(
    MedicamentoAdministradoCreate, OutputSchema
):
    id: UUID
    atendimento_id: UUID
