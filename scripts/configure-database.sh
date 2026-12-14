#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/.."

echo "Configurando usuarios do PostgreSQL..."

sudo docker compose exec -T postgres sh -c '
    export PGPASSWORD="$POSTGRES_PASSWORD"

    exec psql \
        -U "$POSTGRES_USER" \
        -d "$POSTGRES_DB" \
        -v ON_ERROR_STOP=1
' <<'SQL'

\getenv auth_password AUTH_DB_PASSWORD
\getenv people_password PEOPLE_DB_PASSWORD
\getenv medical_password MEDICAL_DB_PASSWORD

BEGIN;

ALTER ROLE medicalfield_auth
WITH PASSWORD :'auth_password';

ALTER ROLE medicalfield_people
WITH PASSWORD :'people_password';

ALTER ROLE medicalfield_medical
WITH PASSWORD :'medical_password';

COMMIT;

SQL

echo "Usuarios configurados com sucesso."
