BEGIN;

CREATE TABLE people.pessoas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    cpf VARCHAR(11) NOT NULL UNIQUE
        CHECK (cpf ~ '^[0-9]{11}$'),

    nome VARCHAR(150) NOT NULL,

    data_nascimento DATE,

    sexo VARCHAR(30),

    telefone VARCHAR(20),

    endereco TEXT,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMIT;