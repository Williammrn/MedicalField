from sqlalchemy import select

from app.models import Prontuario
from app.repositories.base import BaseRepository


class ProntuarioRepository(BaseRepository[Prontuario]):

    def __init__(self, db):
        super().__init__(db, Prontuario)

    def buscar_por_pessoa(self, pessoa_id):

        stmt = select(Prontuario).where(
            Prontuario.pessoa_id == pessoa_id
        )

        return self.db.scalar(stmt)
