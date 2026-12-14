from dataclasses import dataclass
from uuid import UUID
from typing import Literal


@dataclass(frozen=True)
class Identity:

    profissional_id: UUID
    sessao_id: UUID

    perfil: Literal["ADMIN", "SOCORRISTA"]

    dispositivo_id: UUID | None = None
