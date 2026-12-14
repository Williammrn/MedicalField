from sqlalchemy import select, func

from app.models import Documento, EnvioEmail
from app.repositories.base import BaseRepository


class DocumentoRepository(BaseRepository[Documento]):

    def __init__(self, db):
        super().__init__(db, Documento)

    def buscar_por_versao(self, atendimento_id, versao):

        stmt = select(Documento).where(
            Documento.atendimento_id == atendimento_id,
            Documento.versao == versao
        )

        return self.db.scalar(stmt)

    def proxima_versao(self, atendimento_id):

        stmt = select(func.max(Documento.versao)).where(
            Documento.atendimento_id == atendimento_id
        )

        return (self.db.scalar(stmt) or 0) + 1


class EnvioEmailRepository(BaseRepository[EnvioEmail]):

    def __init__(self, db):
        super().__init__(db, EnvioEmail)

    def listar_por_documento(
        self, documento_id, limit=50, offset=0
    ):

        return self.listar(
            limit=limit,
            offset=offset,
            filtros=(
                EnvioEmail.documento_id == documento_id,
            ),
            ordem=(
                EnvioEmail.criado_em.desc(),
                EnvioEmail.id
            )
        )
