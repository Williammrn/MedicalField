from uuid import UUID
from datetime import datetime
from typing import Any

from sqlalchemy import (
    String,
    Text,
    DateTime,
    ForeignKey,
    text
)

from sqlalchemy.dialects.postgresql import (
    UUID as PG_UUID,
    JSONB
)

from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class Correcao(Base):

    __tablename__ = "correcoes"

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )

    atendimento_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("medical.atendimentos.id"),
        nullable=False
    )

    profissional_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        nullable=False
    )

    entidade: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    entidade_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        nullable=False
    )

    campo_alterado: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    valor_anterior: Mapped[Any] = mapped_column(
        JSONB,
        nullable=True
    )

    valor_novo: Mapped[Any] = mapped_column(
        JSONB,
        nullable=True
    )

    justificativa: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    data_hora: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
