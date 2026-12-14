from uuid import UUID
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    String,
    Text,
    Integer,
    SmallInteger,
    Numeric,
    DateTime,
    ForeignKey,
    Computed,
    FetchedValue,
    text
)

from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class Atendimento(Base):

    __tablename__ = "atendimentos"

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )

    prontuario_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("medical.prontuarios.id"),
        nullable=False
    )

    profissional_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        nullable=False
    )

    dispositivo_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        nullable=False
    )

    equipe: Mapped[str | None] = mapped_column(
        String(100)
    )

    local_ocorrencia: Mapped[str | None] = mapped_column(
        Text
    )

    data_hora_inicio: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    data_hora_fim: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )

    # Sinais vitais

    pressao_sistolica: Mapped[int | None] = mapped_column(
        Integer
    )

    pressao_diastolica: Mapped[int | None] = mapped_column(
        Integer
    )

    frequencia_cardiaca: Mapped[int | None] = mapped_column(
        Integer
    )

    frequencia_respiratoria: Mapped[int | None] = mapped_column(
        Integer
    )

    saturacao: Mapped[Decimal | None] = mapped_column(
        Numeric(5, 2)
    )

    temperatura: Mapped[Decimal | None] = mapped_column(
        Numeric(4, 2)
    )

    data_hora_afericao: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )

    # Glasgow

    glasgow_ocular: Mapped[int | None] = mapped_column(
        SmallInteger
    )

    glasgow_verbal: Mapped[int | None] = mapped_column(
        SmallInteger
    )

    glasgow_motor: Mapped[int | None] = mapped_column(
        SmallInteger
    )

    glasgow_total: Mapped[int | None] = mapped_column(
        SmallInteger,
        Computed(
            "glasgow_ocular + glasgow_verbal + glasgow_motor",
            persisted=True
        )
    )

    # Triagem

    protocolo_triagem: Mapped[str | None] = mapped_column(
        String(20)
    )

    classificacao_triagem: Mapped[str | None] = mapped_column(
        String(20)
    )

    data_hora_triagem: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )

    # Informacoes complementares

    observacoes: Mapped[str | None] = mapped_column(
        Text
    )

    destino_paciente: Mapped[str | None] = mapped_column(
        String(100)
    )

    hospital_destino: Mapped[str | None] = mapped_column(
        String(150)
    )

    # Controle do atendimento

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'ABERTO'")
    )

    versao: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("1"),
        server_onupdate=FetchedValue()
    )

    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    atualizado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP"),
        server_onupdate=FetchedValue()
    )
