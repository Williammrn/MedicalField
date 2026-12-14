from typing import Generic, TypeVar

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.config.database import Base


T = TypeVar("T", bound=Base)


class BaseRepository(Generic[T]):

    def __init__(self, db: Session, model: type[T]):
        self.db = db
        self.model = model

    def buscar_por_id(self, id):
        return self.db.get(self.model, id)

    def buscar_com_bloqueio(self, id):
        stmt = (
            select(self.model)
            .where(self.model.id == id)
            .with_for_update()
            .execution_options(populate_existing=True)
        )

        return self.db.scalar(stmt)

    def listar(self, limit=50, offset=0, filtros=(), ordem=()):

        stmt = select(self.model).where(*filtros)

        if ordem:
            stmt = stmt.order_by(*ordem)
        else:
            stmt = stmt.order_by(self.model.id)

        stmt = stmt.limit(limit).offset(offset)

        return list(self.db.scalars(stmt).all())

    def contar(self, filtros=()):

        stmt = (
            select(func.count())
            .select_from(self.model)
            .where(*filtros)
        )

        return self.db.scalar(stmt)

    def criar(self, dados: dict):

        registro = self.model(**dados)

        self.db.add(registro)
        self.db.flush()
        self.db.refresh(registro)

        return registro

    def atualizar(self, registro: T, dados: dict):

        for campo, valor in dados.items():
            setattr(registro, campo, valor)

        self.db.flush()
        self.db.refresh(registro)

        return registro
