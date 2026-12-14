const PessoaService =
    require('./PessoaService');

const AuditLogService =
    require('./AuditLogService');

const IdempotencyService =
    require('./IdempotencyService');

const SyncService =
    require('./SyncService');

module.exports = {
    PessoaService,
    AuditLogService,
    IdempotencyService,
    SyncService
};

module.exports.ClientAuditLogService =
    require('./ClientAuditLogService');
