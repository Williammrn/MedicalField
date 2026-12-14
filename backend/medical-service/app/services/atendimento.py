from app.models import Atendimento
from app.utils.validations import validar_atendimento

from app.repositories import (
    AtendimentoRepository,
    ProntuarioRepository
)

from app.utils.errors import AppError

from app.utils.helpers import (
    exigir_registro,
    resposta_paginada
)

from app.security.permissions import (
    exigir_dispositivo,
    autorizar_atendimento
)


class AtendimentoService:

    def __init__(self, db):

        self.db = db

        self.repository = AtendimentoRepository(db)

        self.prontuarios = ProntuarioRepository(db)

    def listar(
        self, paginacao, identidade, prontuario_id=None
    ):

        filtros = []

        if prontuario_id is not None:
            filtros.append(
                Atendimento.prontuario_id == prontuario_id
            )

        if identidade.perfil != "ADMIN":
            filtros.append(
                Atendimento.profissional_id ==
                    identidade.profissional_id
            )

        dados = self.repository.listar(
            limit=paginacao.limit,
            offset=paginacao.offset,
            filtros=filtros,
            ordem=(
                Atendimento.data_hora_inicio.desc(),
                Atendimento.id
            )
        )

        total = self.repository.contar(filtros)

        return resposta_paginada(
            dados, total,
            paginacao.page, paginacao.limit
        )

    def buscar_por_id(self, id, identidade, bloquear=False):

        if bloquear:
            registro = self.repository.buscar_com_bloqueio(id)
        else:
            registro = self.repository.buscar_por_id(id)

        atendimento = exigir_registro(
            registro,
            "Atendimento nao encontrado"
        )

        autorizar_atendimento(
            atendimento,
            identidade
        )

        return atendimento

    def validar_aberto(self, atendimento):

        if atendimento.status != "ABERTO":
            raise AppError(
                "Atendimento ja finalizado",
                409,
                "ATENDIMENTO_FINALIZADO"
            )

    def validar_versao(self, atendimento, versao_base):

        if atendimento.versao != versao_base:
            raise AppError(
                "Versao desatualizada",
                409,
                "VERSION_CONFLICT"
            )

    def criar(self, dados, identidade):

        exigir_dispositivo(identidade)

        exigir_registro(
            self.prontuarios.buscar_por_id(
                dados.prontuario_id
            ),
            "Prontuario nao encontrado"
        )

        valores = dados.model_dump(exclude_unset=True)

        if valores.get("id") is None:
            valores.pop("id", None)

        validar_atendimento(valores)

        valores["profissional_id"] = identidade.profissional_id

        valores["dispositivo_id"] = identidade.dispositivo_id

        return self.repository.criar(valores)

    def atualizar(self, id, dados, identidade):

        atendimento = self.buscar_por_id(
            id, identidade, bloquear=True
        )

        self.validar_aberto(atendimento)

        self.validar_versao(
            atendimento,
            dados.versao_base
        )

        valores = dados.model_dump(
            exclude_unset=True,
            exclude={"versao_base"}
        )

        campos = (
            "protocolo_triagem",
            "classificacao_triagem",
            "data_hora_triagem"
        )

        atuais = {
            campo: getattr(atendimento, campo)
            for campo in campos
        }

        atuais.update(valores)

        validar_atendimento(atuais)

        return self.repository.atualizar(
            atendimento,
            valores
        )

    def finalizar(self, id, dados, identidade):

        atendimento = self.buscar_por_id(
            id, identidade, bloquear=True
        )

        self.validar_aberto(atendimento)

        self.validar_versao(
            atendimento,
            dados.versao_base
        )

        if dados.data_hora_fim < atendimento.data_hora_inicio:
            raise AppError(
                "Data de finalizacao invalida",
                400,
                "INVALID_DATE"
            )

        return self.repository.atualizar(
            atendimento,
            {
                "status": "FINALIZADO",
                "data_hora_fim": dados.data_hora_fim
            }
        )
