from uuid import UUID
from datetime import datetime
from ipaddress import IPv4Address, IPv6Address
from typing import Literal

from pydantic import Field, AwareDatetime, model_validator

from app.schemas.common import (
    InputSchema,
    OutputSchema,
    Pagination
)


class AuditLogResponse(OutputSchema):
    id: UUID
    data_hora: datetime
    ip: str | IPv4Address | IPv6Address

    profissional_id: UUID | None

    metodo_http: str
    rota: str
    status_http: int
    tempo_processamento_ms: int


class AuditLogFilter(Pagination):
    profissional_id: UUID | None = None
    metodo_http: str | None = Field(None, max_length=10)
    status_http: int | None = Field(None, ge=100, le=599)

    inicio: AwareDatetime | None = None
    fim: AwareDatetime | None = None

    @model_validator(mode="after")
    def validar_periodo(self):
        if self.inicio and self.fim and self.inicio > self.fim:
            raise ValueError("Periodo invalido")

        return self


class ClientAuditLogCreate(InputSchema):
    id: UUID

    operacao: Literal[
        "INSERT",
        "UPDATE",
        "CONSULTA",
        "FINALIZACAO",
        "CORRECAO"
    ]

    entidade: Literal[
        "prontuario",
        "atendimento",
        "medicamento",
        "medicamento_administrado",
        "procedimento",
        "correcao"
    ]

    entidade_id: UUID | None = None

    resultado: Literal["SUCESSO", "ERRO", "CONFLITO"]
    modo: Literal["ONLINE", "OFFLINE"]

    data_hora: AwareDatetime


class ClientAuditLogResponse(OutputSchema):
    id: UUID
    status: Literal["REGISTRADO", "JA_REGISTRADO"]
    repetido: bool


class ClientAuditLogListResponse(OutputSchema):

    id: UUID

    profissional_id: UUID
    dispositivo_id: UUID

    operacao: str
    entidade: str
    entidade_id: UUID | None

    resultado: str
    modo: str

    data_hora: datetime
    recebido_em: datetime
