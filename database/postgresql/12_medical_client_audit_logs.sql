BEGIN;

CREATE TABLE IF NOT EXISTS medical.client_audit_logs (

    id UUID PRIMARY KEY,

    profissional_id UUID NOT NULL,

    dispositivo_id UUID NOT NULL,

    operacao VARCHAR(20) NOT NULL
        CHECK (operacao IN (
            'INSERT',
            'UPDATE',
            'CONSULTA',
            'FINALIZACAO',
            'CORRECAO'
        )),

    entidade VARCHAR(50) NOT NULL
        CHECK (entidade IN (
            'prontuario',
            'atendimento',
            'medicamento',
            'medicamento_administrado',
            'procedimento',
            'correcao'
        )),

    entidade_id UUID,

    resultado VARCHAR(20) NOT NULL
        CHECK (resultado IN (
            'SUCESSO',
            'ERRO',
            'CONFLITO'
        )),

    modo VARCHAR(10) NOT NULL
        CHECK (modo IN ('ONLINE', 'OFFLINE')),

    data_hora TIMESTAMPTZ NOT NULL,

    recebido_em TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    hash_requisicao VARCHAR(64) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_medical_client_logs_profissional
    ON medical.client_audit_logs (
        profissional_id,
        data_hora DESC
    );

CREATE INDEX IF NOT EXISTS idx_medical_client_logs_dispositivo
    ON medical.client_audit_logs (
        dispositivo_id,
        data_hora DESC
    );

GRANT SELECT, INSERT
    ON medical.client_audit_logs
    TO medicalfield_medical;

COMMIT;
