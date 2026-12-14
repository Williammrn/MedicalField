from uuid import UUID
from datetime import datetime
from typing import Literal

from pydantic import (
    Field,
    AwareDatetime,
    JsonValue,
    model_validator
)

from app.schemas.common import InputSchema, OutputSchema

from app.schemas.prontuario import ProntuarioCreate

from app.schemas.atendimento import (
    AtendimentoCreate,
    AtendimentoUpdate,
    AtendimentoFinalizar
)

from app.schemas.medicamento_administrado import (
    MedicamentoAdministradoCreate
)

from app.schemas.procedimento import ProcedimentoCreate
from app.schemas.correcao import CorrecaoCreate


class SyncOperation(InputSchema):

    chave_operacao: UUID

    entidade: Literal[
        "prontuario",
        "atendimento",
        "medicamento_administrado",
        "procedimento",
        "correcao"
    ]

    entidade_id: UUID

    atendimento_id: UUID | None = None

    operacao: Literal[
        "INSERT",
        "UPDATE",
        "FINALIZACAO"
    ]

    dados: dict[str, JsonValue]

    data_hora: AwareDatetime

    @model_validator(mode="after")
    def validar_operacao(self):

        schemas = {
            ("prontuario", "INSERT"): ProntuarioCreate,
            ("atendimento", "INSERT"): AtendimentoCreate,
            ("atendimento", "UPDATE"): AtendimentoUpdate,
            ("atendimento", "FINALIZACAO"): AtendimentoFinalizar,
            ("medicamento_administrado", "INSERT"):
                MedicamentoAdministradoCreate,
            ("procedimento", "INSERT"): ProcedimentoCreate,
            ("correcao", "INSERT"): CorrecaoCreate
        }

        schema = schemas.get(
            (self.entidade, self.operacao)
        )

        if schema is None:
            raise ValueError("Operacao nao permitida")

        validado = schema.model_validate(self.dados)

        if getattr(validado, "id", None) not in (
            None, self.entidade_id
        ):
            raise ValueError("Identificadores diferentes")

        entidades_filhas = {
            "medicamento_administrado",
            "procedimento",
            "correcao"
        }

        if self.entidade in entidades_filhas:
            if self.atendimento_id is None:
                raise ValueError("atendimento_id obrigatorio")

        elif self.atendimento_id is not None:
            raise ValueError("atendimento_id nao permitido")

        self.dados = validado.model_dump(
            mode="json",
            exclude_unset=True
        )

        return self


class SyncPush(InputSchema):
    operacoes: list[SyncOperation] = Field(
        min_length=1, max_length=100
    )


class SyncOperationResponse(OutputSchema):
    chave_operacao: UUID
    status_http: int
    repetida: bool
    resposta: dict[str, JsonValue]


class SyncPushResponse(OutputSchema):
    total: int
    sucessos: int
    falhas: int
    resultados: list[SyncOperationResponse]


class SyncPull(InputSchema):
    cursor: str = Field(
        default="0",
        pattern=r"^(0|[1-9][0-9]{0,18})$"
    )

    limit: int = Field(default=100, ge=1, le=500)

    @model_validator(mode="after")
    def validar_cursor(self):
        if int(self.cursor) > 9223372036854775807:
            raise ValueError("Cursor invalido")

        return self


class SyncEventResponse(OutputSchema):
    sequencia: str
    entidade: str
    entidade_id: UUID
    operacao: str
    dados: JsonValue
    criado_em: datetime


class SyncPullResponse(OutputSchema):
    cursor_anterior: str
    proximo_cursor: str
    possui_mais: bool
    total: int
    eventos: list[SyncEventResponse]
