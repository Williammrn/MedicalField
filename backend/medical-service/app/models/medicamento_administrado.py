from uuid import UUID
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    String,
    Text,
    Numeric,
    DateTime,
    ForeignKey,
    text
)

from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class MedicamentoAdministrado(Base):

    __tablename__ = "medicamentos_administrados"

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

    medicamento_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("medical.medicamentos.id"),
        nullable=False
    )

    dose: Mapped[Decimal] = mapped_column(
        Numeric(12, 4),
        nullable=False
    )

    unidade: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    via_administracao: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    data_hora: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    observacoes: Mapped[str | None] = mapped_column(
        Text
    )
