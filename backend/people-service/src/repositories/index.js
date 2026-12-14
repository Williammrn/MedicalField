const PessoaRepository =
    require('./PessoaRepository');

const AuditLogRepository =
    require('./AuditLogRepository');

const IdempotencyRepository =
    require('./IdempotencyRepository');

const EventoSincronizacaoRepository =
    require('./EventoSincronizacaoRepository');

module.exports = {
    PessoaRepository,
    AuditLogRepository,
    IdempotencyRepository,
    EventoSincronizacaoRepository
};

module.exports.ClientAuditLogRepository =
    require('./ClientAuditLogRepository');
