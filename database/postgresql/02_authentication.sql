BEGIN;

-- ==========================================
-- TABELA DE PROFISSIONAIS
-- ==========================================

CREATE TABLE authentication.profissionais (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    nome VARCHAR(150) NOT NULL,

    tipo_registro VARCHAR(20) NOT NULL
        CHECK (tipo_registro IN (
            'CRM',
            'COREN',
            'SOCORRISTA'
        )),

    numero_registro VARCHAR(30) NOT NULL,

    uf VARCHAR(2) NOT NULL DEFAULT '',

    senha_hash TEXT NOT NULL,

    perfil VARCHAR(20) NOT NULL
        CHECK (perfil IN (
            'ADMIN',
            'SOCORRISTA'
        )),

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (tipo_registro, numero_registro, uf)
);


-- ==========================================
-- TABELA DE DISPOSITIVOS
-- ==========================================

CREATE TABLE authentication.dispositivos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    nome VARCHAR(100) NOT NULL,

    identificador VARCHAR(150) NOT NULL UNIQUE,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    ultimo_acesso TIMESTAMPTZ
);


-- ==========================================
-- TABELA DE SESSÕES
-- ==========================================

CREATE TABLE authentication.sessoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    profissional_id UUID NOT NULL,

    dispositivo_id UUID,

    refresh_token_hash TEXT NOT NULL UNIQUE,

    criada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    expira_em TIMESTAMPTZ NOT NULL,

    revogada_em TIMESTAMPTZ,

    CONSTRAINT fk_sessao_profissional
        FOREIGN KEY (profissional_id)
        REFERENCES authentication.profissionais(id),

    CONSTRAINT fk_sessao_dispositivo
        FOREIGN KEY (dispositivo_id)
        REFERENCES authentication.dispositivos(id),

    CONSTRAINT chk_expiracao_sessao
        CHECK (expira_em > criada_em)
);

COMMIT;