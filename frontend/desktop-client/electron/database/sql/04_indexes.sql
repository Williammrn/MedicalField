PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

CREATE INDEX IF NOT EXISTS idx_pessoas_nome
ON pessoas (nome);

CREATE INDEX IF NOT EXISTS idx_pessoas_atualizado
ON pessoas (atualizado_em);

CREATE INDEX IF NOT EXISTS idx_atendimentos_profissional
ON atendimentos (profissional_id);

CREATE INDEX IF NOT EXISTS idx_atendimentos_dispositivo
ON atendimentos (dispositivo_id);

CREATE INDEX IF NOT EXISTS idx_atendimentos_data
ON atendimentos (data_hora_inicio DESC);

CREATE INDEX IF NOT EXISTS idx_atendimentos_status
ON atendimentos (status);

CREATE INDEX IF NOT EXISTS idx_atendimentos_historico
ON atendimentos (
    prontuario_id,
    data_hora_inicio DESC
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_medicamentos_nome
ON medicamentos (LOWER(TRIM(nome)));

CREATE INDEX IF NOT EXISTS idx_medicamentos_ativo
ON medicamentos (ativo);

CREATE INDEX IF NOT EXISTS idx_medicamentos_adm_atendimento
ON medicamentos_administrados (atendimento_id);

CREATE INDEX IF NOT EXISTS idx_medicamentos_adm_catalogo
ON medicamentos_administrados (medicamento_id);

CREATE INDEX IF NOT EXISTS idx_procedimentos_atendimento
ON procedimentos (atendimento_id);

CREATE INDEX IF NOT EXISTS idx_correcoes_atendimento
ON correcoes (atendimento_id);

CREATE INDEX IF NOT EXISTS idx_correcoes_profissional
ON correcoes (profissional_id);

CREATE INDEX IF NOT EXISTS idx_local_auth_dispositivo
ON local_auth (dispositivo_id);

CREATE INDEX IF NOT EXISTS idx_local_auth_expiracao
ON local_auth (autorizacao_expira_em);

CREATE INDEX IF NOT EXISTS idx_outbox_processamento
ON outbox (
    status,
    prioridade,
    criado_em
);

CREATE INDEX IF NOT EXISTS idx_outbox_entidade
ON outbox (
    entidade,
    entidade_id
);

CREATE INDEX IF NOT EXISTS idx_outbox_servico
ON outbox (
    servico,
    status
);

CREATE INDEX IF NOT EXISTS idx_outbox_retentativa
ON outbox (
    status,
    proxima_tentativa_em
);

CREATE INDEX IF NOT EXISTS idx_outbox_profissional
ON outbox (
    profissional_id,
    status
);

SELECT *
FROM outbox
WHERE status = 'PENDING'
AND (
    proxima_tentativa_em IS NULL
    OR proxima_tentativa_em <= :agora_utc
)
ORDER BY prioridade ASC, criado_em ASC, id ASC
LIMIT 100;

CREATE INDEX IF NOT EXISTS idx_mapping_servidor
ON sync_id_mapping (
    entidade,
    id_servidor
);

CREATE INDEX IF NOT EXISTS idx_local_audit_status
ON local_audit_logs (
    status,
    data_hora
);

CREATE INDEX IF NOT EXISTS idx_local_audit_profissional
ON local_audit_logs (profissional_id);

CREATE INDEX IF NOT EXISTS idx_local_audit_data
ON local_audit_logs (data_hora DESC);

CREATE INDEX IF NOT EXISTS idx_local_audit_entidade
ON local_audit_logs (
    entidade,
    entidade_id
);

COMMIT;