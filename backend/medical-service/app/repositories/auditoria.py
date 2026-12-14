from sqlalchemy.dialects.postgresql import insert

from app.models import AuditLog, ClientAuditLog
from app.repositories.base import BaseRepository


class AuditLogRepository(BaseRepository[AuditLog]):

    def __init__(self, db):
        super().__init__(db, AuditLog)

    def montar_filtros(self, filtros):

        condicoes = []

        for campo in (
            "profissional_id",
            "metodo_http",
            "status_http"
        ):
            valor = getattr(filtros, campo, None)

            if valor is not None:
                condicoes.append(
                    getattr(AuditLog, campo) == valor
                )

        if filtros.inicio:
            condicoes.append(
                AuditLog.data_hora >= filtros.inicio
            )

        if filtros.fim:
            condicoes.append(
                AuditLog.data_hora <= filtros.fim
            )

        return condicoes


class ClientAuditLogRepository(
    BaseRepository[ClientAuditLog]
):

    def __init__(self, db):
        super().__init__(db, ClientAuditLog)

    def inserir_se_ausente(self, dados):

        stmt = (
            insert(ClientAuditLog)
            .values(**dados)
            .on_conflict_do_nothing(
                index_elements=["id"]
            )
            .returning(ClientAuditLog.id)
        )

        return self.db.scalar(stmt) is not None
