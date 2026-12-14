BEGIN;

CREATE TABLE medical.prontuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    pessoa_id UUID NOT NULL UNIQUE,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE medical.atendimentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    prontuario_id UUID NOT NULL,

    profissional_id UUID NOT NULL,

    dispositivo_id UUID NOT NULL,

    equipe VARCHAR(100) NOT NULL,

    local_ocorrencia TEXT,

    data_hora_inicio TIMESTAMPTZ NOT NULL,

    data_hora_fim TIMESTAMPTZ,

    -- Sinais vitais

    pressao_sistolica INTEGER,

    pressao_diastolica INTEGER,

    frequencia_cardiaca INTEGER,

    frequencia_respiratoria INTEGER,

    saturacao NUMERIC(5,2)
        CHECK (saturacao BETWEEN 0 AND 100),

    temperatura NUMERIC(4,2),

    data_hora_afericao TIMESTAMPTZ,

    -- Escala de Glasgow

    glasgow_ocular SMALLINT
        CHECK (glasgow_ocular BETWEEN 1 AND 4),

    glasgow_verbal SMALLINT
        CHECK (glasgow_verbal BETWEEN 1 AND 5),

    glasgow_motor SMALLINT
        CHECK (glasgow_motor BETWEEN 1 AND 6),

    glasgow_total SMALLINT GENERATED ALWAYS AS (
        glasgow_ocular +
        glasgow_verbal +
        glasgow_motor
    ) STORED,

    -- Triagem

    protocolo_triagem VARCHAR(20)
        CHECK (protocolo_triagem IN (
            'MANCHESTER',
            'START'
        )),

    classificacao_triagem VARCHAR(20),

    data_hora_triagem TIMESTAMPTZ,

    -- Informacoes complementares

    observacoes TEXT,

    destino_paciente VARCHAR(100),

    hospital_destino VARCHAR(150),

    status VARCHAR(20) NOT NULL DEFAULT 'ABERTO'
        CHECK (status IN (
            'ABERTO',
            'FINALIZADO'
        )),

    versao INTEGER NOT NULL DEFAULT 1
        CHECK (versao > 0),

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_atendimento_prontuario
        FOREIGN KEY (prontuario_id)
        REFERENCES medical.prontuarios(id),

    CONSTRAINT chk_periodo_atendimento
        CHECK (
            data_hora_fim IS NULL
            OR data_hora_fim >= data_hora_inicio
        )
);

CREATE TABLE medical.medicamentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    nome VARCHAR(150) NOT NULL,

    descricao TEXT,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE medical.medicamentos_administrados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    atendimento_id UUID NOT NULL,

    medicamento_id UUID NOT NULL,

    dose NUMERIC(12,4) NOT NULL
        CHECK (dose > 0),

    unidade VARCHAR(30) NOT NULL,

    via_administracao VARCHAR(50),

    data_hora TIMESTAMPTZ NOT NULL,

    observacoes TEXT,

    CONSTRAINT fk_medicamento_atendimento
        FOREIGN KEY (atendimento_id)
        REFERENCES medical.atendimentos(id),

    CONSTRAINT fk_medicamento_catalogo
        FOREIGN KEY (medicamento_id)
        REFERENCES medical.medicamentos(id)
);

CREATE TABLE medical.procedimentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    atendimento_id UUID NOT NULL,

    descricao TEXT NOT NULL,

    data_hora TIMESTAMPTZ NOT NULL,

    observacoes TEXT,

    CONSTRAINT fk_procedimento_atendimento
        FOREIGN KEY (atendimento_id)
        REFERENCES medical.atendimentos(id)
);

CREATE TABLE medical.correcoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    atendimento_id UUID NOT NULL,

    profissional_id UUID NOT NULL,

    entidade VARCHAR(50) NOT NULL,

    entidade_id UUID NOT NULL,

    campo_alterado VARCHAR(100) NOT NULL,

    valor_anterior JSONB,

    valor_novo JSONB,

    justificativa TEXT NOT NULL,

    data_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_correcao_atendimento
        FOREIGN KEY (atendimento_id)
        REFERENCES medical.atendimentos(id)
);

CREATE TABLE medical.documentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    atendimento_id UUID NOT NULL,

    profissional_id UUID NOT NULL,

    arquivo TEXT NOT NULL,

    hash_sha256 VARCHAR(64) NOT NULL,

    versao INTEGER NOT NULL DEFAULT 1
        CHECK (versao > 0),

    gerado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_documento_atendimento
        FOREIGN KEY (atendimento_id)
        REFERENCES medical.atendimentos(id),

    UNIQUE (atendimento_id, versao)
);

CREATE TABLE medical.envios_email (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    documento_id UUID NOT NULL,

    profissional_id UUID NOT NULL,

    destinatario VARCHAR(254) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE'
        CHECK (status IN (
            'PENDENTE',
            'ENVIADO',
            'ERRO'
        )),

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    enviado_em TIMESTAMPTZ,

    erro TEXT,

    CONSTRAINT fk_email_documento
        FOREIGN KEY (documento_id)
        REFERENCES medical.documentos(id)
);

COMMIT;