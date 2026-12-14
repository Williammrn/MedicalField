from uuid import UUID
from datetime import datetime
from typing import Literal

from pydantic import EmailStr, Field

from app.schemas.common import InputSchema, OutputSchema


class EnvioEmailCreate(InputSchema):
    destinatario: EmailStr = Field(max_length=254)


class EnvioEmailResponse(OutputSchema):
    id: UUID
    documento_id: UUID
    profissional_id: UUID

    destinatario: str

    status: Literal[
        "PENDENTE",
        "ENVIADO",
        "ERRO"
    ]

    criado_em: datetime
    enviado_em: datetime | None
