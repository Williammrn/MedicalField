PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS pessoas (
    id TEXT PRIMARY KEY NOT NULL,

    cpf TEXT NOT NULL UNIQUE
        CHECK (
            LENGTH(cpf) = 11
            AND cpf NOT GLOB '*[^0-9]*'
        ),

    nome TEXT NOT NULL,
    data_nascimento TEXT,
    sexo TEXT,
    telefone TEXT,
    endereco TEXT,

    criado_em TEXT NOT NULL,
    atualizado_em TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS prontuarios (
    id TEXT PRIMARY KEY NOT NULL,

    pessoa_id TEXT NOT NULL UNIQUE,

    criado_em TEXT NOT NULL,

    FOREIGN KEY (pessoa_id)
        REFERENCES pessoas(id)
);

CREATE TABLE IF NOT EXISTS atendimentos (
    id TEXT PRIMARY KEY NOT NULL,

    prontuario_id TEXT NOT NULL,
    profissional_id TEXT NOT NULL,
    dispositivo_id TEXT NOT NULL,

    equipe TEXT NOT NULL,
    local_ocorrencia TEXT,

    data_hora_inicio TEXT NOT NULL,
    data_hora_fim TEXT,

    -- Sinais vitais
    pressao_sistolica INTEGER,
    pressao_diastolica INTEGER,
    frequencia_cardiaca INTEGER,
    frequencia_respiratoria INTEGER,

    saturacao REAL CHECK (
        saturacao BETWEEN 0 AND 100
    ),

    temperatura REAL,
    data_hora_afericao TEXT,

    -- Escala de Glasgow
    glasgow_ocular INTEGER CHECK (
        glasgow_ocular BETWEEN 1 AND 4
    ),

    glasgow_verbal INTEGER CHECK (
        glasgow_verbal BETWEEN 1 AND 5
    ),

    glasgow_motor INTEGER CHECK (
        glasgow_motor BETWEEN 1 AND 6
    ),

    glasgow_total INTEGER
        GENERATED ALWAYS AS (
            glasgow_ocular +
            glasgow_verbal +
            glasgow_motor
        ) STORED,

    -- Triagem
    protocolo_triagem TEXT CHECK (
        protocolo_triagem IN (
            'MANCHESTER',
            'START'
        )
    ),

    classificacao_triagem TEXT,
    data_hora_triagem TEXT,

    -- Informacoes complementares
    observacoes TEXT,
    destino_paciente TEXT,
    hospital_destino TEXT,

    status TEXT NOT NULL DEFAULT 'ABERTO'
        CHECK (
            status IN (
                'ABERTO',
                'FINALIZADO'
            )
        ),

    versao INTEGER NOT NULL DEFAULT 1
        CHECK (versao > 0),

    criado_em TEXT NOT NULL,
    atualizado_em TEXT NOT NULL,

    CHECK (
        data_hora_fim IS NULL
        OR data_hora_fim >= data_hora_inicio
    ),

    FOREIGN KEY (prontuario_id)
        REFERENCES prontuarios(id)
);

CREATE TABLE IF NOT EXISTS medicamentos (
    id TEXT PRIMARY KEY NOT NULL,

    nome TEXT NOT NULL,
    descricao TEXT,

    ativo INTEGER NOT NULL DEFAULT 1
        CHECK (ativo IN (0, 1)),

    criado_em TEXT NOT NULL,
    atualizado_em TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS medicamentos_administrados (
    id TEXT PRIMARY KEY NOT NULL,

    atendimento_id TEXT NOT NULL,
    medicamento_id TEXT NOT NULL,

    dose TEXT NOT NULL CHECK (
        CAST(dose AS REAL) > 0
    ),

    unidade TEXT NOT NULL,
    via_administracao TEXT,

    data_hora TEXT NOT NULL,
    observacoes TEXT,

    FOREIGN KEY (atendimento_id)
        REFERENCES atendimentos(id),

    FOREIGN KEY (medicamento_id)
        REFERENCES medicamentos(id)
);

CREATE TABLE IF NOT EXISTS procedimentos (
    id TEXT PRIMARY KEY NOT NULL,

    atendimento_id TEXT NOT NULL,

    descricao TEXT NOT NULL,
    data_hora TEXT NOT NULL,
    observacoes TEXT,

    FOREIGN KEY (atendimento_id)
        REFERENCES atendimentos(id)
);

CREATE TABLE IF NOT EXISTS correcoes (
    id TEXT PRIMARY KEY NOT NULL,

    atendimento_id TEXT NOT NULL,
    profissional_id TEXT NOT NULL,

    entidade TEXT NOT NULL,
    entidade_id TEXT NOT NULL,

    campo_alterado TEXT NOT NULL,

    valor_anterior TEXT,
    valor_novo TEXT,

    justificativa TEXT NOT NULL,
    data_hora TEXT NOT NULL,

    FOREIGN KEY (atendimento_id)
        REFERENCES atendimentos(id)
);

COMMIT;