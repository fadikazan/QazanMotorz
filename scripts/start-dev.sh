#!/usr/bin/env bash
# تشغيل قازان موتورز مع آخر نسخة بيانات (Postgres.app → DATABASE_URL) ثم pnpm dev.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

bash "$ROOT/scripts/sync-db-from-postgresapp.sh"

if lsof -nP -iTCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then
  pid="$(lsof -t -nP -iTCP:3000 -sTCP:LISTEN | head -1 || true)"
  if [[ -n "$pid" ]]; then
  cmd="$(ps -p "$pid" -o command= 2>/dev/null || true)"
  if [[ "$cmd" != *"QazanMotorz"* && "$cmd" != *"@qazan/web"* && "$cmd" != *"next dev --port 3000"* ]]; then
    echo "⚠️  تحرير المنفذ 3000 (عملية أخرى: $pid)"
    kill "$pid" 2>/dev/null || true
    sleep 1
  fi
  fi
fi

exec pnpm dev
