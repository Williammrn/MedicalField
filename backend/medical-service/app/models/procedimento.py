from uuid import UUID
from datetime import datetime

from sqlalchemy import (
    Text,
    DateTime,
    ForeignKey,
    text
)

from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class Procedimento(Base):

    __tablename__ = "procedimentos"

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

    descricao: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    data_hora: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    observacoes: Mapped[str | None] = mapped_column(
        Text
    )
