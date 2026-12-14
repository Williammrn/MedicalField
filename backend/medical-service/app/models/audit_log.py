from uuid import UUID
from datetime import datetime

from sqlalchemy import (
    String,
    Text,
    Integer,
    BigInteger,
    DateTime,
    text
)

from sqlalchemy.dialects.postgresql import (
    UUID as PG_UUID,
    INET
)

from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class AuditLog(Base):

    __tablename__ = "audit_logs"

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )

    data_hora: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    ip: Mapped[str] = mapped_column(
        INET,
        nullable=False
    )

    profissional_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True)
    )

    metodo_http: Mapped[str] = mapped_column(
        String(10),
        nullable=False
    )

    rota: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    status_http: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    tempo_processamento_ms: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False
    )
