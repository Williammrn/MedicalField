from app.repositories.base import BaseRepository
from app.repositories.prontuario import ProntuarioRepository
from app.repositories.atendimento import AtendimentoRepository

from app.repositories.registros import (
    MedicamentoRepository,
    MedicamentoAdministradoRepository,
    ProcedimentoRepository,
    CorrecaoRepository
)

from app.repositories.documentos import (
    DocumentoRepository,
    EnvioEmailRepository
)

from app.repositories.auditoria import (
    AuditLogRepository,
    ClientAuditLogRepository
)

from app.repositories.sincronizacao import (
    IdempotencyRepository,
    EventoSincronizacaoRepository
)
