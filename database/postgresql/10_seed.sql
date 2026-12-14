BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto
WITH SCHEMA authentication;

INSERT INTO authentication.profissionais (
    id,
    nome,
    tipo_registro,
    numero_registro,
    uf,
    senha_hash,
    perfil
)
VALUES
(
    '10000000-0000-4000-8000-000000000001',
    'Administrador MedicalField',
    'SOCORRISTA',
    'ADMIN001',
    '',
    authentication.crypt(
        'Admin@Teste2026',
        authentication.gen_salt('bf', 12)
    ),
    'ADMIN'
),
(
    '10000000-0000-4000-8000-000000000002',
    'Carlos Almeida - Ficticio',
    'CRM',
    'TESTE001',
    'RS',
    authentication.crypt(
        'Socorrista@Teste2026',
        authentication.gen_salt('bf', 12)
    ),
    'SOCORRISTA'
),
(
    '10000000-0000-4000-8000-000000000003',
    'Mariana Costa - Ficticio',
    'COREN',
    'TESTE002',
    'RS',
    authentication.crypt(
        'Socorrista@Teste2026',
        authentication.gen_salt('bf', 12)
    ),
    'SOCORRISTA'
),
(
    '10000000-0000-4000-8000-000000000004',
    'Pedro Santos - Ficticio',
    'SOCORRISTA',
    'SOC001',
    '',
    authentication.crypt(
        'Socorrista@Teste2026',
        authentication.gen_salt('bf', 12)
    ),
    'SOCORRISTA'
)
ON CONFLICT DO NOTHING;

INSERT INTO authentication.dispositivos (
    id,
    nome,
    identificador
)
VALUES
(
    '20000000-0000-4000-8000-000000000001',
    'Dispositivo Ambulancia 01',
    'MEDICALFIELD-DEVICE-001'
),
(
    '20000000-0000-4000-8000-000000000002',
    'Dispositivo Ambulancia 02',
    'MEDICALFIELD-DEVICE-002'
),
(
    '20000000-0000-4000-8000-000000000003',
    'Dispositivo Ambulancia 03',
    'MEDICALFIELD-DEVICE-003'
)
ON CONFLICT DO NOTHING;

INSERT INTO people.pessoas (
    id,
    cpf,
    nome,
    data_nascimento,
    sexo
)
VALUES
(
    '30000000-0000-4000-8000-000000000001',
    '00000000001',
    'Paciente Teste 01',
    '1985-05-15',
    'Masculino'
),
(
    '30000000-0000-4000-8000-000000000002',
    '00000000002',
    'Paciente Teste 02',
    '1992-08-20',
    'Feminino'
),
(
    '30000000-0000-4000-8000-000000000003',
    '00000000003',
    'Paciente Teste 03',
    '1978-03-10',
    'Masculino'
),
(
    '30000000-0000-4000-8000-000000000004',
    '00000000004',
    'Paciente Teste 04',
    '2000-11-25',
    'Feminino'
),
(
    '30000000-0000-4000-8000-000000000005',
    '00000000005',
    'Paciente Teste 05',
    '1965-07-18',
    'Masculino'
)
ON CONFLICT DO NOTHING;

INSERT INTO medical.medicamentos (
    nome,
    descricao
)
VALUES
(
    'Medicamento Teste 01',
    'Registro ficticio para desenvolvimento'
),
(
    'Medicamento Teste 02',
    'Registro ficticio para desenvolvimento'
),
(
    'Medicamento Teste 03',
    'Registro ficticio para desenvolvimento'
),
(
    'Medicamento Teste 04',
    'Registro ficticio para desenvolvimento'
),
(
    'Medicamento Teste 05',
    'Registro ficticio para desenvolvimento'
)
ON CONFLICT DO NOTHING;

INSERT INTO medical.prontuarios (
    id,
    pessoa_id
)
VALUES
(
    '40000000-0000-4000-8000-000000000001',
    '30000000-0000-4000-8000-000000000001'
),
(
    '40000000-0000-4000-8000-000000000002',
    '30000000-0000-4000-8000-000000000002'
),
(
    '40000000-0000-4000-8000-000000000003',
    '30000000-0000-4000-8000-000000000003'
)
ON CONFLICT DO NOTHING;

COMMIT;