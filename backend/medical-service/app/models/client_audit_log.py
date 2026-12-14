from uuid import UUID
from datetime import datetime

from sqlalchemy import String, DateTime, text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class ClientAuditLog(Base):

    __tablename__ = "client_audit_logs"

    id: Mapped[UUID] = mapped_column(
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

    operacao: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    entidade: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    entidade_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True)
    )

    resultado: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    modo: Mapped[str] = mapped_column(
        String(10),
        nullable=False
    )

    data_hora: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    recebido_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    hash_requisicao: Mapped[str] = mapped_column(
        String(64),
        nullable=False
    )
