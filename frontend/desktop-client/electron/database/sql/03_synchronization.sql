PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS outbox (
    id TEXT PRIMARY KEY NOT NULL,

    servico TEXT NOT NULL
        CHECK (
            servico IN (
                'PEOPLE',
                'MEDICAL'
            )
        ),

    entidade TEXT NOT NULL,
    entidade_id TEXT NOT NULL,

    profissional_id TEXT NOT NULL,
    dispositivo_id TEXT NOT NULL,

    operacao TEXT NOT NULL
        CHECK (
            operacao IN (
                'INSERT',
                'UPDATE',
                'DELETE'
            )
        ),

    payload TEXT NOT NULL
        CHECK (json_valid(payload)),

    versao_base INTEGER
        CHECK (versao_base > 0),

    status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (
            status IN (
                'PENDING',
                'PROCESSING',
                'SYNCED',
                'ERROR',
                'CONFLICT'
            )
        ),

    prioridade INTEGER NOT NULL DEFAULT 100,

    tentativas INTEGER NOT NULL DEFAULT 0
        CHECK (tentativas >= 0),

    ultimo_erro TEXT,

    criado_em TEXT NOT NULL,
    ultima_tentativa_em TEXT,
    proxima_tentativa_em TEXT,
    sincronizado_em TEXT,

    FOREIGN KEY (dispositivo_id)
        REFERENCES local_device(id)
);

CREATE TABLE IF NOT EXISTS sync_state (
    servico TEXT PRIMARY KEY NOT NULL
        CHECK (
            servico IN (
                'PEOPLE',
                'MEDICAL'
            )
        ),

    ultima_sequencia INTEGER NOT NULL DEFAULT 0
        CHECK (ultima_sequencia >= 0),

    ultima_sincronizacao TEXT,
    ultimo_pull_em TEXT,
    ultimo_push_em TEXT,

    ultimo_erro TEXT
);

INSERT INTO sync_state (
    servico,
    ultima_sequencia
)
VALUES
    ('PEOPLE', 0),
    ('MEDICAL', 0)
ON CONFLICT (servico) DO NOTHING;

CREATE TABLE IF NOT EXISTS sync_id_mapping (
    id TEXT PRIMARY KEY NOT NULL,

    entidade TEXT NOT NULL,

    id_local TEXT NOT NULL,
    id_servidor TEXT NOT NULL,

    criado_em TEXT NOT NULL,

    UNIQUE (
        entidade,
        id_local
    )
);

CREATE TABLE IF NOT EXISTS local_audit_logs (
    id TEXT PRIMARY KEY NOT NULL,

    profissional_id TEXT,
    dispositivo_id TEXT,

    operacao TEXT NOT NULL,
    entidade TEXT,
    entidade_id TEXT,

    resultado TEXT NOT NULL
        CHECK (
            resultado IN (
                'SUCCESS',
                'FAILURE'
            )
        ),

    data_hora TEXT NOT NULL,

    modo_conexao TEXT NOT NULL
        CHECK (
            modo_conexao IN (
                'ONLINE',
                'OFFLINE'
            )
        ),

    status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (
            status IN (
                'PENDING',
                'PROCESSING',
                'SYNCED',
                'ERROR'
            )
        ),

    tentativas INTEGER NOT NULL DEFAULT 0
        CHECK (tentativas >= 0),

    sincronizado_em TEXT,
    ultimo_erro TEXT
);

COMMIT;