from app.repositories import ProcedimentoRepository

from app.services.atendimento import AtendimentoService

from app.utils.helpers import resposta_paginada


class ProcedimentoService:

    def __init__(self, db):

        self.repository = ProcedimentoRepository(db)

        self.atendimentos = AtendimentoService(db)

    def registrar(self, atendimento_id, dados, identidade):

        atendimento = self.atendimentos.buscar_por_id(
            atendimento_id,
            identidade,
            bloquear=True
        )

        self.atendimentos.validar_aberto(atendimento)

        valores = dados.model_dump(exclude_unset=True)

        if valores.get("id") is None:
            valores.pop("id", None)

        valores["atendimento_id"] = atendimento_id

        return self.repository.criar(valores)

    def listar(self, atendimento_id, paginacao, identidade):

        self.atendimentos.buscar_por_id(
            atendimento_id,
            identidade
        )

        dados = self.repository.listar_por_atendimento(
            atendimento_id,
            paginacao.limit,
            paginacao.offset
        )

        total = self.repository.contar(
            (
                self.repository.model.atendimento_id ==
                    atendimento_id,
            )
        )

        return resposta_paginada(
            dados, total,
            paginacao.page, paginacao.limit
        )
