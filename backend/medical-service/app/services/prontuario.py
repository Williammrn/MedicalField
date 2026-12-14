from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from app.models import Prontuario, Atendimento

from app.repositories import ProntuarioRepository

from app.adapters.people_service import PeopleServiceAdapter

from app.utils.helpers import (
    exigir_registro,
    resposta_paginada
)


class ProntuarioService:

    def __init__(self, db):

        self.db = db
        self.repository = ProntuarioRepository(db)
        self.people = PeopleServiceAdapter()

    def filtros_acesso(self, identidade):

        if identidade.perfil == "ADMIN":
            return ()

        return (
            select(Atendimento.id)
            .where(
                Atendimento.prontuario_id == Prontuario.id,
                Atendimento.profissional_id ==
                    identidade.profissional_id
            )
            .exists(),
        )

    def listar(self, paginacao, identidade):

        filtros = self.filtros_acesso(identidade)

        dados = self.repository.listar(
            limit=paginacao.limit,
            offset=paginacao.offset,
            filtros=filtros
        )

        total = self.repository.contar(filtros)

        return resposta_paginada(
            dados, total,
            paginacao.page, paginacao.limit
        )

    def buscar_por_id(self, id, identidade):

        stmt = select(Prontuario).where(
            Prontuario.id == id,
            *self.filtros_acesso(identidade)
        )

        return exigir_registro(
            self.db.scalar(stmt),
            "Prontuario nao encontrado"
        )

    def buscar_por_pessoa(self, pessoa_id, identidade):

        stmt = select(Prontuario).where(
            Prontuario.pessoa_id == pessoa_id,
            *self.filtros_acesso(identidade)
        )

        return exigir_registro(
            self.db.scalar(stmt),
            "Prontuario nao encontrado"
        )

    def criar(self, dados, token):

        self.people.buscar_pessoa(
            dados.pessoa_id,
            token
        )

        valores = dados.model_dump(exclude_none=True)

        stmt = (
            insert(Prontuario)
            .values(**valores)
            .on_conflict_do_nothing(
                index_elements=["pessoa_id"]
            )
            .returning(Prontuario)
        )

        prontuario = self.db.scalar(stmt)

        if prontuario is not None:
            return prontuario, True

        return exigir_registro(
            self.repository.buscar_por_pessoa(
                dados.pessoa_id
            ),
            "Prontuario nao encontrado"
        ), False
