from app.repositories import CorrecaoRepository
from app.services.atendimento import AtendimentoService
from app.schemas.atendimento import AtendimentoCampos
from app.utils.errors import AppError
from app.utils.helpers import resposta_paginada
from app.security.permissions import exigir_dispositivo


class CorrecaoService:

    CAMPOS_PERMITIDOS = {
        "observacoes",
        "local_ocorrencia",
        "destino_paciente",
        "hospital_destino"
    }

    def __init__(self, db):

        self.repository = CorrecaoRepository(db)
        self.atendimentos = AtendimentoService(db)

    def registrar(self, atendimento_id, dados, identidade):

        exigir_dispositivo(identidade)

        atendimento = self.atendimentos.buscar_por_id(
            atendimento_id,
            identidade,
            bloquear=True
        )

        self.atendimentos.validar_versao(
            atendimento,
            dados.versao_base
        )

        if atendimento.status != "FINALIZADO":
            raise AppError(
                "Atendimento ainda aberto",
                409,
                "ATENDIMENTO_ABERTO"
            )

        if (
            dados.entidade != "atendimento"
            or dados.entidade_id != atendimento_id
            or dados.campo_alterado not in self.CAMPOS_PERMITIDOS
        ):
            raise AppError(
                "Campo nao permitido para correcao",
                400,
                "INVALID_CORRECTION"
            )

        campo = dados.campo_alterado

        validado = AtendimentoCampos.model_validate({
            campo: dados.valor_novo
        })

        anterior = getattr(atendimento, campo)
        novo = getattr(validado, campo)

        if anterior == novo:
            raise AppError(
                "Nenhuma alteracao identificada",
                400,
                "NO_CHANGES"
            )

        valores = {
            "atendimento_id": atendimento_id,
            "profissional_id": identidade.profissional_id,
            "entidade": dados.entidade,
            "entidade_id": dados.entidade_id,
            "campo_alterado": campo,
            "valor_anterior": anterior,
            "valor_novo": novo,
            "justificativa": dados.justificativa
        }

        if dados.id is not None:
            valores["id"] = dados.id

        correcao = self.repository.criar(valores)

        self.atendimentos.repository.atualizar(
            atendimento,
            {campo: novo}
        )

        return correcao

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

        total = self.repository.contar((
            self.repository.model.atendimento_id == atendimento_id,
        ))

        return resposta_paginada(
            dados, total,
            paginacao.page, paginacao.limit
        )
