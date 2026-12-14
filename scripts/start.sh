#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/.."

echo "======================================"
echo " MedicalField - Inicializando"
echo "======================================"

echo "[1/5] Preparando ambiente..."

bash scripts/setup.sh

echo "[2/5] Inicializando PostgreSQL..."

sudo docker compose up -d \
    --wait \
    --wait-timeout 180 \
    postgres

echo "[3/5] Configurando banco de dados..."

bash scripts/configure-database.sh

echo "[4/5] Construindo e iniciando servicos..."

sudo docker compose up -d \
    --build \
    --wait \
    --wait-timeout 180

echo "[5/5] Verificando containers..."

sudo docker compose ps

echo "======================================"
echo " MedicalField - Containers iniciados"
echo " Painel: http://localhost:3000"
echo "======================================"

echo "Utilize npm run logs para acompanhar os servicos."
