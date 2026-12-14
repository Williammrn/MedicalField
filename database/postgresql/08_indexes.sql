BEGIN;

CREATE INDEX IF NOT EXISTS idx_sessoes_profissional
ON authentication.sessoes (profissional_id);

CREATE INDEX IF NOT EXISTS idx_sessoes_dispositivo
ON authentication.sessoes (dispositivo_id);

CREATE INDEX IF NOT EXISTS idx_sessoes_expiracao
ON authentication.sessoes (expira_em);

CREATE INDEX IF NOT EXISTS idx_pessoas_nome
ON people.pessoas (nome);

CREATE INDEX IF NOT EXISTS idx_pessoas_atualizado_em
ON people.pessoas (atualizado_em);

CREATE INDEX IF NOT EXISTS idx_atendimentos_prontuario
ON medical.atendimentos (prontuario_id);

CREATE INDEX IF NOT EXISTS idx_atendimentos_profissional
ON medical.atendimentos (profissional_id);

CREATE INDEX IF NOT EXISTS idx_atendimentos_dispositivo
ON medical.atendimentos (dispositivo_id);

CREATE INDEX IF NOT EXISTS idx_atendimentos_data
ON medical.atendimentos (data_hora_inicio DESC);

CREATE INDEX IF NOT EXISTS idx_atendimentos_status
ON medical.atendimentos (status);

CREATE INDEX IF NOT EXISTS idx_atendimentos_historico
ON medical.atendimentos (
    prontuario_id,
    data_hora_inicio DESC
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_medicamentos_nome
ON medical.medicamentos (LOWER(TRIM(nome)));

CREATE INDEX IF NOT EXISTS idx_medicamentos_adm_atendimento
ON medical.medicamentos_administrados (atendimento_id);

CREATE INDEX IF NOT EXISTS idx_medicamentos_adm_catalogo
ON medical.medicamentos_administrados (medicamento_id);

CREATE INDEX IF NOT EXISTS idx_procedimentos_atendimento
ON medical.procedimentos (atendimento_id);

CREATE INDEX IF NOT EXISTS idx_correcoes_atendimento
ON medical.correcoes (atendimento_id);

CREATE INDEX IF NOT EXISTS idx_correcoes_profissional
ON medical.correcoes (profissional_id);

CREATE INDEX IF NOT EXISTS idx_envios_documento
ON medical.envios_email (documento_id);

CREATE INDEX IF NOT EXISTS idx_envios_status
ON medical.envios_email (status);

CREATE INDEX IF NOT EXISTS idx_auth_logs_data
ON authentication.audit_logs (data_hora DESC);

CREATE INDEX IF NOT EXISTS idx_auth_logs_profissional
ON authentication.audit_logs (profissional_id);

CREATE INDEX IF NOT EXISTS idx_people_logs_data
ON people.audit_logs (data_hora DESC);

CREATE INDEX IF NOT EXISTS idx_people_logs_profissional
ON people.audit_logs (profissional_id);

CREATE INDEX IF NOT EXISTS idx_medical_logs_data
ON medical.audit_logs (data_hora DESC);

CREATE INDEX IF NOT EXISTS idx_medical_logs_profissional
ON medical.audit_logs (profissional_id);

CREATE INDEX IF NOT EXISTS idx_people_eventos_entidade
ON people.eventos_sincronizacao (
    entidade,
    entidade_id
);

CREATE INDEX IF NOT EXISTS idx_medical_eventos_entidade
ON medical.eventos_sincronizacao (
    entidade,
    entidade_id
);

CREATE INDEX IF NOT EXISTS idx_people_idempotency_data
ON people.idempotency_requests (criado_em);

CREATE INDEX IF NOT EXISTS idx_medical_idempotency_data
ON medical.idempotency_requests (criado_em);

COMMIT;