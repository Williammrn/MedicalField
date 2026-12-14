from uuid import UUID
from datetime import datetime
from typing import Any

from sqlalchemy import (
    BigInteger,
    String,
    DateTime,
    Identity,
    text
)

from sqlalchemy.dialects.postgresql import (
    UUID as PG_UUID,
    JSONB
)

from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class EventoSincronizacao(Base):

    __tablename__ = "eventos_sincronizacao"

    sequencia: Mapped[int] = mapped_column(
        BigInteger,
        Identity(),
        primary_key=True
    )

    entidade: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    entidade_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        nullable=False
    )

    operacao: Mapped[str] = mapped_column(
        String(10),
        nullable=False
    )

    dados: Mapped[Any] = mapped_column(
        JSONB,
        nullable=True
    )

    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
