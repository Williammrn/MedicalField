BEGIN;

CREATE TABLE people.idempotency_requests (
    chave_operacao UUID PRIMARY KEY,

    profissional_id UUID NOT NULL,

    dispositivo_id UUID NOT NULL,

    hash_requisicao VARCHAR(64) NOT NULL,

    status VARCHAR(20) NOT NULL
        DEFAULT 'PROCESSANDO'
        CHECK (status IN (
            'PROCESSANDO',
            'CONCLUIDO',
            'ERRO'
        )),

    resposta JSONB,

    status_http INTEGER
        CHECK (status_http BETWEEN 100 AND 599),

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE people.eventos_sincronizacao (
    sequencia BIGINT GENERATED ALWAYS AS IDENTITY
        PRIMARY KEY,

    entidade VARCHAR(50) NOT NULL,

    entidade_id UUID NOT NULL,

    operacao VARCHAR(20) NOT NULL
        CHECK (operacao IN (
            'INSERT',
            'UPDATE',
            'DELETE'
        )),

    dados JSONB NOT NULL,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE medical.idempotency_requests (
    chave_operacao UUID PRIMARY KEY,

    profissional_id UUID NOT NULL,

    dispositivo_id UUID NOT NULL,

    hash_requisicao VARCHAR(64) NOT NULL,

    status VARCHAR(20) NOT NULL
        DEFAULT 'PROCESSANDO'
        CHECK (status IN (
            'PROCESSANDO',
            'CONCLUIDO',
            'ERRO'
        )),

    resposta JSONB,

    status_http INTEGER
        CHECK (status_http BETWEEN 100 AND 599),

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE medical.eventos_sincronizacao (
    sequencia BIGINT GENERATED ALWAYS AS IDENTITY
        PRIMARY KEY,

    entidade VARCHAR(50) NOT NULL,

    entidade_id UUID NOT NULL,

    operacao VARCHAR(20) NOT NULL
        CHECK (operacao IN (
            'INSERT',
            'UPDATE',
            'DELETE'
        )),

    dados JSONB NOT NULL,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMIT;

