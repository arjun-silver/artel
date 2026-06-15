#!/bin/sh
set -e

echo "→ Применяем миграции базы данных…"
bun server/db/db-script.ts up

echo "→ Запускаем сервер…"
exec node .output/server/index.mjs
