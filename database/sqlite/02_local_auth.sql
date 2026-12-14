PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS local_device (
    id TEXT PRIMARY KEY NOT NULL,

    identificador TEXT NOT NULL UNIQUE,

    nome TEXT NOT NULL,

    ativo INTEGER NOT NULL DEFAULT 1
        CHECK (ativo IN (0, 1)),

    registrado_em TEXT NOT NULL,

    ultimo_acesso_online TEXT,

    registro_local INTEGER NOT NULL DEFAULT 1
        UNIQUE CHECK (registro_local = 1)
);

CREATE TABLE IF NOT EXISTS local_auth (
    profissional_id TEXT PRIMARY KEY NOT NULL,

    dispositivo_id TEXT NOT NULL,

    nome TEXT NOT NULL,

    tipo_registro TEXT NOT NULL
        CHECK (
            tipo_registro IN (
                'CRM',
                'COREN',
                'SOCORRISTA'
            )
        ),

    numero_registro TEXT NOT NULL,

    uf TEXT NOT NULL DEFAULT '',

    perfil TEXT NOT NULL
        CHECK (
            perfil IN (
                'ADMIN',
                'SOCORRISTA'
            )
        ),

    senha_hash TEXT NOT NULL,

    ativo INTEGER NOT NULL DEFAULT 1
        CHECK (ativo IN (0, 1)),

    ultimo_login_online TEXT NOT NULL,

    ultimo_login_offline TEXT,

    autorizacao_expira_em TEXT NOT NULL,

    tentativas_falhas INTEGER NOT NULL DEFAULT 0
        CHECK (tentativas_falhas >= 0),

    bloqueado_ate TEXT,

    criado_em TEXT NOT NULL,

    atualizado_em TEXT NOT NULL,

    UNIQUE (
        tipo_registro,
        numero_registro,
        uf
    ),

    CHECK (
        autorizacao_expira_em > ultimo_login_online
    ),

    FOREIGN KEY (dispositivo_id)
        REFERENCES local_device(id)
);

COMMIT;