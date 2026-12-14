from app.models import Atendimento
from app.repositories.base import BaseRepository


class AtendimentoRepository(BaseRepository[Atendimento]):

    def __init__(self, db):
        super().__init__(db, Atendimento)

    def listar_por_prontuario(
        self, prontuario_id, limit=50, offset=0
    ):

        return self.listar(
            limit=limit,
            offset=offset,
            filtros=(
                Atendimento.prontuario_id == prontuario_id,
            ),
            ordem=(
                Atendimento.data_hora_inicio.desc(),
                Atendimento.id
            )
        )
