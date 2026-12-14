from app.schemas.common import (
    InputSchema,
    OutputSchema,
    Pagination,
    PaginationInfo,
    PaginatedResponse
)

from app.schemas.prontuario import (
    ProntuarioCreate,
    ProntuarioResponse
)

from app.schemas.atendimento import (
    AtendimentoCreate,
    AtendimentoUpdate,
    AtendimentoFinalizar,
    AtendimentoResponse
)

from app.schemas.medicamento import MedicamentoResponse

from app.schemas.medicamento_administrado import (
    MedicamentoAdministradoCreate,
    MedicamentoAdministradoResponse
)

from app.schemas.procedimento import (
    ProcedimentoCreate,
    ProcedimentoResponse
)

from app.schemas.correcao import (
    CorrecaoCreate,
    CorrecaoResponse
)

from app.schemas.documento import DocumentoResponse

from app.schemas.envio_email import (
    EnvioEmailCreate,
    EnvioEmailResponse
)

from app.schemas.audit_log import (
    AuditLogResponse,
    AuditLogFilter,
    ClientAuditLogCreate,
    ClientAuditLogResponse
)

from app.schemas.sync import (
    SyncOperation,
    SyncPush,
    SyncOperationResponse,
    SyncPushResponse,
    SyncPull,
    SyncEventResponse,
    SyncPullResponse
)
