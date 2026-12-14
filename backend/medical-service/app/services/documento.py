import hashlib

from uuid import uuid4
from pathlib import Path

from sqlalchemy import select

from app.config.settings import settings

from app.models import (
    Medicamento,
    MedicamentoAdministrado,
    Procedimento
)

from app.repositories import (
    DocumentoRepository,
    ProntuarioRepository
)

from app.services.atendimento import AtendimentoService
from app.adapters.people_service import PeopleServiceAdapter

from app.security.permissions import exigir_admin
from app.utils.helpers import exigir_registro
from app.utils.errors import AppError
from app.utils.pdf import gerar_pdf


class DocumentoService:

    def __init__(self, db):

        self.db = db
        self.repository = DocumentoRepository(db)
        self.atendimentos = AtendimentoService(db)
        self.prontuarios = ProntuarioRepository(db)
        self.people = PeopleServiceAdapter()

        self.storage = (
            Path(settings.medical_storage_path) / "documents"
        ).resolve()

    def gerar(self, atendimento_id, identidade, token):

        exigir_admin(identidade)

        atendimento = self.atendimentos.buscar_por_id(
            atendimento_id,
            identidade,
            bloquear=True
        )

        if atendimento.status != "FINALIZADO":

            raise AppError(
                "Finalize o atendimento antes de gerar o PDF",
                409,
                "ATENDIMENTO_ABERTO"
            )

        prontuario = exigir_registro(
            self.prontuarios.buscar_por_id(
                atendimento.prontuario_id
            ),
            "Prontuario nao encontrado"
        )

        pessoa = self.people.buscar_pessoa(
            prontuario.pessoa_id,
            token
        )

        medicamentos = self.db.execute(
            select(MedicamentoAdministrado, Medicamento.nome)
            .join(
                Medicamento,
                Medicamento.id ==
                    MedicamentoAdministrado.medicamento_id
            )
            .where(
                MedicamentoAdministrado.atendimento_id ==
                    atendimento_id
            )
            .order_by(MedicamentoAdministrado.data_hora)
        ).all()

        procedimentos = self.db.scalars(
            select(Procedimento)
            .where(
                Procedimento.atendimento_id == atendimento_id
            )
            .order_by(Procedimento.data_hora)
        ).all()

        documento_id = uuid4()
        nome = f"{documento_id}.pdf"

        self.storage.mkdir(parents=True, exist_ok=True)

        arquivo = self.storage / nome

        try:

            gerar_pdf(
                arquivo,
                pessoa,
                atendimento,
                medicamentos,
                procedimentos
            )

            hash_pdf = hashlib.sha256(
                arquivo.read_bytes()
            ).hexdigest()

            documento = self.repository.criar({
                "id": documento_id,
                "atendimento_id": atendimento_id,
                "profissional_id": identidade.profissional_id,
                "arquivo": nome,
                "hash_sha256": hash_pdf,
                "versao": self.repository.proxima_versao(
                    atendimento_id
                )
            })

            self.db.commit()

            return documento

        except Exception:

            self.db.rollback()
            arquivo.unlink(missing_ok=True)
            raise

    def buscar(self, id, identidade):

        exigir_admin(identidade)

        return exigir_registro(
            self.repository.buscar_por_id(id),
            "Documento nao encontrado"
        )

    def obter_arquivo(self, id, identidade):

        documento = self.buscar(id, identidade)

        arquivo = (
            self.storage / documento.arquivo
        ).resolve()

        if arquivo.parent != self.storage or not arquivo.is_file():

            raise AppError(
                "Arquivo nao encontrado",
                404,
                "FILE_NOT_FOUND"
            )

        return arquivo
