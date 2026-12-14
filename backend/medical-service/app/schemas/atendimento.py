from uuid import UUID
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import Field, AwareDatetime, model_validator

from app.schemas.common import InputSchema, OutputSchema


class AtendimentoCampos(InputSchema):

    equipe: str | None = Field(None, max_length=100)
    local_ocorrencia: str | None = Field(None, max_length=2000)

    pressao_sistolica: int | None = Field(None, ge=0)
    pressao_diastolica: int | None = Field(None, ge=0)

    frequencia_cardiaca: int | None = Field(None, ge=0)
    frequencia_respiratoria: int | None = Field(None, ge=0)

    saturacao: Decimal | None = Field(
        None, ge=0, le=100, max_digits=5, decimal_places=2
    )

    temperatura: Decimal | None = Field(
        None, max_digits=4, decimal_places=2
    )

    data_hora_afericao: AwareDatetime | None = None

    glasgow_ocular: int | None = Field(None, ge=1, le=4)
    glasgow_verbal: int | None = Field(None, ge=1, le=5)
    glasgow_motor: int | None = Field(None, ge=1, le=6)

    protocolo_triagem: Literal["MANCHESTER", "START"] | None = None

    classificacao_triagem: str | None = Field(
        None, max_length=20
    )

    data_hora_triagem: AwareDatetime | None = None

    observacoes: str | None = Field(None, max_length=10000)
    destino_paciente: str | None = Field(None, max_length=100)
    hospital_destino: str | None = Field(None, max_length=150)


class AtendimentoCreate(AtendimentoCampos):
    id: UUID | None = None
    prontuario_id: UUID
    data_hora_inicio: AwareDatetime


class AtendimentoUpdate(AtendimentoCampos):
    versao_base: int = Field(ge=1)

    @model_validator(mode="after")
    def validar_atualizacao(self):
        campos = self.model_fields_set - {"versao_base"}

        if not campos:
            raise ValueError("Nenhum campo para atualizar")

        return self


class AtendimentoFinalizar(InputSchema):
    data_hora_fim: AwareDatetime
    versao_base: int = Field(ge=1)


class AtendimentoResponse(AtendimentoCampos, OutputSchema):
    id: UUID
    prontuario_id: UUID
    profissional_id: UUID
    dispositivo_id: UUID

    data_hora_inicio: datetime
    data_hora_fim: datetime | None

    glasgow_total: int | None

    status: Literal["ABERTO", "FINALIZADO"]
    versao: int

    criado_em: datetime
    atualizado_em: datetime
