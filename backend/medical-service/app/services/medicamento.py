from app.models import Medicamento

from app.repositories import (
    MedicamentoRepository,
    MedicamentoAdministradoRepository
)

from app.services.atendimento import AtendimentoService

from app.utils.errors import AppError

from app.utils.helpers import (
    exigir_registro,
    resposta_paginada
)


class MedicamentoService:

    def __init__(self, db):

        self.catalogo = MedicamentoRepository(db)

        self.registros = MedicamentoAdministradoRepository(db)

        self.atendimentos = AtendimentoService(db)

    def listar(self, paginacao):

        dados = self.catalogo.listar_ativos(
            paginacao.limit,
            paginacao.offset
        )

        total = self.catalogo.contar(
            (Medicamento.ativo.is_(True),)
        )

        return resposta_paginada(
            dados, total,
            paginacao.page, paginacao.limit
        )

    def buscar_por_id(self, id):

        return exigir_registro(
            self.catalogo.buscar_por_id(id),
            "Medicamento nao encontrado"
        )

    def registrar(self, atendimento_id, dados, identidade):

        atendimento = self.atendimentos.buscar_por_id(
            atendimento_id,
            identidade,
            bloquear=True
        )

        self.atendimentos.validar_aberto(atendimento)

        medicamento = self.buscar_por_id(
            dados.medicamento_id
        )

        if not medicamento.ativo:
            raise AppError(
                "Medicamento inativo no catalogo",
                409,
                "MEDICAMENTO_INATIVO"
            )

        valores = dados.model_dump(exclude_unset=True)

        if valores.get("id") is None:
            valores.pop("id", None)

        valores["atendimento_id"] = atendimento_id

        return self.registros.criar(valores)

    def listar_administrados(
        self, atendimento_id, paginacao, identidade
    ):

        self.atendimentos.buscar_por_id(
            atendimento_id,
            identidade
        )

        dados = self.registros.listar_por_atendimento(
            atendimento_id,
            paginacao.limit,
            paginacao.offset
        )

        total = self.registros.contar(
            (
                self.registros.model.atendimento_id ==
                    atendimento_id,
            )
        )

        return resposta_paginada(
            dados, total,
            paginacao.page, paginacao.limit
        )
