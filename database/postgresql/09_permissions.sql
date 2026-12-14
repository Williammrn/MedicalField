BEGIN;

CREATE ROLE medicalfield_auth
WITH LOGIN
NOSUPERUSER
NOCREATEDB
NOCREATEROLE
NOREPLICATION;

CREATE ROLE medicalfield_people
WITH LOGIN
NOSUPERUSER
NOCREATEDB
NOCREATEROLE
NOREPLICATION;

CREATE ROLE medicalfield_medical
WITH LOGIN
NOSUPERUSER
NOCREATEDB
NOCREATEROLE
NOREPLICATION;

REVOKE ALL ON DATABASE medicalfield FROM PUBLIC;

REVOKE ALL ON SCHEMA public FROM PUBLIC;

REVOKE ALL ON SCHEMA authentication FROM PUBLIC;
REVOKE ALL ON SCHEMA people FROM PUBLIC;
REVOKE ALL ON SCHEMA medical FROM PUBLIC;

GRANT CONNECT ON DATABASE medicalfield TO
    medicalfield_auth,
    medicalfield_people,
    medicalfield_medical;

    GRANT USAGE ON SCHEMA authentication
TO medicalfield_auth;

GRANT SELECT, INSERT, UPDATE
ON authentication.profissionais,
   authentication.dispositivos,
   authentication.sessoes
TO medicalfield_auth;

GRANT SELECT, INSERT
ON authentication.audit_logs
TO medicalfield_auth;

GRANT USAGE ON SCHEMA people
TO medicalfield_people;

GRANT SELECT, INSERT, UPDATE
ON people.pessoas
TO medicalfield_people;

GRANT SELECT, INSERT, UPDATE
ON people.idempotency_requests
TO medicalfield_people;

GRANT SELECT, INSERT
ON people.eventos_sincronizacao
TO medicalfield_people;

GRANT SELECT, INSERT
ON people.audit_logs
TO medicalfield_people;

GRANT USAGE
ON ALL SEQUENCES IN SCHEMA people
TO medicalfield_people;

GRANT USAGE ON SCHEMA medical
TO medicalfield_medical;

GRANT SELECT, INSERT
ON medical.prontuarios
TO medicalfield_medical;

GRANT SELECT, INSERT, UPDATE
ON medical.atendimentos,
   medical.medicamentos_administrados,
   medical.procedimentos
TO medicalfield_medical;

GRANT SELECT
ON medical.medicamentos
TO medicalfield_medical;

GRANT SELECT, INSERT
ON medical.correcoes,
   medical.documentos
TO medicalfield_medical;

GRANT SELECT, INSERT, UPDATE
ON medical.envios_email,
   medical.idempotency_requests
TO medicalfield_medical;

GRANT SELECT, INSERT
ON medical.eventos_sincronizacao,
   medical.audit_logs
TO medicalfield_medical;

GRANT USAGE
ON ALL SEQUENCES IN SCHEMA medical
TO medicalfield_medical;

COMMIT;
-- Permissao necessaria para operacoes temporarias do Sequelize
GRANT TEMPORARY ON DATABASE medicalfield TO medicalfield_people;

