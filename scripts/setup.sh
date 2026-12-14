#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/.."

echo "======================================"
echo " MedicalField - Preparando ambiente"
echo "======================================"

echo "[1/4] Verificando dependencias..."

for comando in docker openssl node npm; do

    if ! command -v "$comando" >/dev/null 2>&1; then

        echo "Dependencia ausente: $comando"
        exit 1

    fi

done

sudo docker compose version

sudo docker info >/dev/null

echo "[2/4] Configurando ambiente..."

bash scripts/configure-env.sh

echo "[3/4] Configurando chaves JWT..."

KEY_DIR="$HOME/.medicalfield/keys"

umask 077

mkdir -p "$KEY_DIR"

chmod 700 "$KEY_DIR"

if [ ! -f "$KEY_DIR/private.pem" ]; then

    if [ -f "$KEY_DIR/public.pem" ]; then

        echo "Chave privada ausente."
        exit 1

    fi

    openssl genpkey \
        -algorithm RSA \
        -pkeyopt rsa_keygen_bits:3072 \
        -out "$KEY_DIR/private.pem"

fi

if [ ! -f "$KEY_DIR/public.pem" ]; then

    openssl pkey \
        -in "$KEY_DIR/private.pem" \
        -pubout \
        -out "$KEY_DIR/public.pem"

fi

chmod 600 "$KEY_DIR/private.pem"

chmod 644 "$KEY_DIR/public.pem"

if ! openssl pkey \
    -in "$KEY_DIR/private.pem" \
    -pubout | cmp -s - "$KEY_DIR/public.pem"; then

    echo "As chaves JWT nao correspondem."
    exit 1

fi

echo "[4/4] Validando Docker Compose..."

sudo docker compose config --quiet

echo "======================================"
echo " Ambiente preparado com sucesso!"
echo "======================================"
