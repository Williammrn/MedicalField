#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/.."

umask 077

if [ ! -f .env ]; then

    cp .env.example .env

    for nome in POSTGRES_PASSWORD \
                AUTH_DB_PASSWORD \
                PEOPLE_DB_PASSWORD \
                MEDICAL_DB_PASSWORD; do

        senha="$(openssl rand -hex 32)"

        sed -i "s/^${nome}=.*/${nome}=${senha}/" .env

        unset senha

        echo "Credencial gerada: $nome"

    done

    echo "Arquivo .env criado."

fi

definir_variavel() {

    local nome="$1"
    local valor="$2"

    if grep -q "^${nome}=" .env; then

        sed -i "s|^${nome}=.*|${nome}=${valor}|" .env

    else

        printf '\n%s=%s\n' "$nome" "$valor" >> .env

    fi

}

definir_variavel MF_KEY_DIR "$HOME/.medicalfield/keys"
definir_variavel MF_HOST_UID "$(id -u)"
definir_variavel MF_HOST_GID "$(id -g)"

if ! grep -q '^ADMIN_PORT=' .env; then
    printf '\nADMIN_PORT=3000\n' >> .env
fi

for nome in POSTGRES_PASSWORD \
            AUTH_DB_PASSWORD \
            PEOPLE_DB_PASSWORD \
            MEDICAL_DB_PASSWORD; do

    if ! grep -q "^${nome}=." .env; then

        echo "Credencial ausente: $nome"
        exit 1

    fi

done

chmod 600 .env

echo "Configuracoes do ambiente concluidas."
