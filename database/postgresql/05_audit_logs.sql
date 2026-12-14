BEGIN;

CREATE TABLE authentication.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    data_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    ip INET NOT NULL,

    profissional_id UUID,

    metodo_http VARCHAR(10) NOT NULL,

    rota TEXT NOT NULL,

    status_http INTEGER NOT NULL
        CHECK (status_http BETWEEN 100 AND 599),

    tempo_processamento_ms BIGINT NOT NULL
        CHECK (tempo_processamento_ms >= 0)
);

CREATE TABLE people.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    data_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    ip INET NOT NULL,

    profissional_id UUID,

    metodo_http VARCHAR(10) NOT NULL,

    rota TEXT NOT NULL,

    status_http INTEGER NOT NULL
        CHECK (status_http BETWEEN 100 AND 599),

    tempo_processamento_ms BIGINT NOT NULL
        CHECK (tempo_processamento_ms >= 0)
);

CREATE TABLE medical.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    data_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    ip INET NOT NULL,

    profissional_id UUID,

    metodo_http VARCHAR(10) NOT NULL,

    rota TEXT NOT NULL,

    status_http INTEGER NOT NULL
        CHECK (status_http BETWEEN 100 AND 599),

    tempo_processamento_ms BIGINT NOT NULL
        CHECK (tempo_processamento_ms >= 0)
);

COMMIT;