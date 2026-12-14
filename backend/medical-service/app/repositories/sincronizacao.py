from sqlalchemy import select, update
from sqlalchemy.dialects.postgresql import insert

from app.models import (
    IdempotencyRequest,
    EventoSincronizacao
)


class IdempotencyRepository:

    def __init__(self, db):
        self.db = db

    def reservar(self, dados):

        stmt = (
            insert(IdempotencyRequest)
            .values(**dados)
            .on_conflict_do_nothing(
                index_elements=["chave_operacao"]
            )
            .returning(
                IdempotencyRequest.chave_operacao
            )
        )

        return self.db.scalar(stmt) is not None

    def buscar_com_bloqueio(self, chave):

        stmt = (
            select(IdempotencyRequest)
            .where(
                IdempotencyRequest.chave_operacao == chave
            )
            .with_for_update()
        )

        return self.db.scalar(stmt)

    def concluir(self, chave, resposta, status_http):

        stmt = (
            update(IdempotencyRequest)
            .where(
                IdempotencyRequest.chave_operacao == chave,
                IdempotencyRequest.status == "PROCESSANDO"
            )
            .values(
                status="CONCLUIDO",
                resposta=resposta,
                status_http=status_http
            )
        )

        resultado = self.db.execute(stmt)

        return resultado.rowcount == 1


class EventoSincronizacaoRepository:

    def __init__(self, db):
        self.db = db

    def buscar_apos_cursor(self, cursor, limit=100):

        stmt = (
            select(EventoSincronizacao)
            .where(
                EventoSincronizacao.sequencia > int(cursor)
            )
            .order_by(EventoSincronizacao.sequencia)
            .limit(limit)
        )

        return list(self.db.scalars(stmt).all())
