from uuid import UUID
from datetime import datetime
from typing import Any

from sqlalchemy import (
    String,
    Integer,
    DateTime,
    text
)

from sqlalchemy.dialects.postgresql import (
    UUID as PG_UUID,
    JSONB
)

from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class IdempotencyRequest(Base):

    __tablename__ = "idempotency_requests"

    chave_operacao: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True
    )

    profissional_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        nullable=False
    )

    dispositivo_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        nullable=False
    )

    hash_requisicao: Mapped[str] = mapped_column(
        String(64),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'PROCESSANDO'")
    )

    resposta: Mapped[Any] = mapped_column(
        JSONB,
        nullable=True
    )

    status_http: Mapped[int | None] = mapped_column(
        Integer
    )

    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
