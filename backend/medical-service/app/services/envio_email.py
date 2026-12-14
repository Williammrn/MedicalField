import logging

from datetime import datetime, timezone

from app.repositories import EnvioEmailRepository
from app.services.documento import DocumentoService
from app.adapters.email import EmailAdapter

from app.security.permissions import exigir_admin
from app.utils.helpers import resposta_paginada


logger = logging.getLogger("medicalfield.email")


class EnvioEmailService:

    def __init__(self, db):

        self.db = db
        self.repository = EnvioEmailRepository(db)
        self.documentos = DocumentoService(db)
        self.email = EmailAdapter()

    def enviar(self, documento_id, dados, identidade):

        exigir_admin(identidade)

        arquivo = self.documentos.obter_arquivo(
            documento_id,
            identidade
        )

        self.email.verificar_configuracao()

        envio = self.repository.criar({
            "documento_id": documento_id,
            "profissional_id": identidade.profissional_id,
            "destinatario": str(dados.destinatario),
            "status": "PENDENTE"
        })

        self.db.commit()

        try:

            self.email.enviar(
                str(dados.destinatario),
                arquivo
            )

            valores = {
                "status": "ENVIADO",
                "enviado_em": datetime.now(timezone.utc)
            }

        except Exception as exc:

            logger.error(
                "Falha no envio: %s",
                type(exc).__name__
            )

            valores = {
                "status": "ERRO",
                "erro": "Falha no envio SMTP"
            }

        try:

            envio = self.repository.atualizar(
                envio,
                valores
            )

            self.db.commit()

            return envio

        except Exception:

            self.db.rollback()
            raise

    def listar(self, documento_id, paginacao, identidade):

        self.documentos.buscar(
            documento_id,
            identidade
        )

        dados = self.repository.listar_por_documento(
            documento_id,
            paginacao.limit,
            paginacao.offset
        )

        total = self.repository.contar((
            self.repository.model.documento_id == documento_id,
        ))

        return resposta_paginada(
            dados, total,
            paginacao.page, paginacao.limit
        )
