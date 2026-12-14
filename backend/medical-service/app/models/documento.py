from uuid import UUID
from datetime import datetime

from sqlalchemy import (
    String,
    Text,
    Integer,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    text
)

from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class Documento(Base):

    __tablename__ = "documentos"

    __table_args__ = (
        UniqueConstraint("atendimento_id", "versao"),
    )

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

    arquivo: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    hash_sha256: Mapped[str] = mapped_column(
        String(64),
        nullable=False
    )

    versao: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("1")
    )

    gerado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=text("CURRENT_TIMESTAMP")
    )
