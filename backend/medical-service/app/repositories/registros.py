from app.models import (
    Medicamento,
    MedicamentoAdministrado,
    Procedimento,
    Correcao
)

from app.repositories.base import BaseRepository


class MedicamentoRepository(BaseRepository[Medicamento]):

    def __init__(self, db):
        super().__init__(db, Medicamento)

    def listar_ativos(self, limit=50, offset=0):

        return self.listar(
            limit=limit,
            offset=offset,
            filtros=(Medicamento.ativo.is_(True),),
            ordem=(Medicamento.nome, Medicamento.id)
        )


class RegistroAtendimentoRepository(BaseRepository):

    def listar_por_atendimento(
        self, atendimento_id, limit=50, offset=0
    ):

        return self.listar(
            limit=limit,
            offset=offset,
            filtros=(
                self.model.atendimento_id == atendimento_id,
            ),
            ordem=(
                self.model.data_hora,
                self.model.id
            )
        )


class MedicamentoAdministradoRepository(
    RegistroAtendimentoRepository
):

    def __init__(self, db):
        super().__init__(db, MedicamentoAdministrado)


class ProcedimentoRepository(
    RegistroAtendimentoRepository
):

    def __init__(self, db):
        super().__init__(db, Procedimento)


class CorrecaoRepository(
    RegistroAtendimentoRepository
):

    def __init__(self, db):
        super().__init__(db, Correcao)
