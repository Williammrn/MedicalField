#!/usr/bin/env bash

set -e

cd "$(dirname "$0")/.."

echo "===== DOCKERFILES ====="

for servico in auth-service people-service medical-service; do

    echo ""
    echo "===== $servico ====="

    cat "backend/$servico/Dockerfile"

done

echo ""
echo "===== CONFIGURACAO JAVA ====="

cat backend/auth-service/src/main/resources/application.properties

echo ""
echo "===== CONFIGURACAO NODE ====="

cat backend/people-service/src/config/env.js

echo ""
echo "===== CONFIGURACAO PYTHON ====="

find backend/medical-service/app \
    -type f \
    \( -name 'config.py' -o -name 'settings.py' \) \
    -print -exec cat {} \;

echo ""
echo "===== SCRIPTS POSTGRESQL ====="

ls -1 database/postgresql

echo ""
echo "===== VARIAVEIS DE AMBIENTE ====="

grep -E '^[A-Za-z_][A-Za-z0-9_]*=' .env | cut -d= -f1

echo ""
echo "===== CONFIGURACAO DESKTOP ====="

cat frontend/desktop-client/electron/services/config.cjs

echo ""
echo "===== DOCKER COMPOSE ====="

cat docker-compose.yml

echo ""
echo "===== FIM ====="
