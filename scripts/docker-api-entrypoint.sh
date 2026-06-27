#!/bin/sh
set -e

DB_PKG="/app/node_modules/@qazan/db"
SCHEMA="$DB_PKG/prisma/schema.prisma"
PRISMA_BIN=$(find /app/node_modules -path '*/prisma/build/index.js' ! -path '*/public/*' 2>/dev/null | head -1)
TSX_BIN=$(find /app/node_modules -path '*/tsx/dist/cli.mjs' 2>/dev/null | head -1)

echo "⏳ Waiting for PostgreSQL..."
until pg_isready -h "${POSTGRES_HOST:-postgres}" -p "${POSTGRES_PORT:-5432}" -U "${POSTGRES_USER:-qazan}" > /dev/null 2>&1; do
  sleep 2
done
echo "✅ PostgreSQL is ready"

if [ -n "$PRISMA_BIN" ]; then
  echo "📦 Running database migrations..."
  node "$PRISMA_BIN" migrate deploy --schema="$SCHEMA" || \
    node "$PRISMA_BIN" db push --schema="$SCHEMA" --skip-generate || true

  echo "🔄 Generating Prisma client..."
  cd "$DB_PKG"
  PRISMA_GENERATE_SKIP_AUTOINSTALL=1 node "$PRISMA_BIN" generate || \
    node "$PRISMA_BIN" generate --schema="$SCHEMA" || true

  if [ "${RUN_SEED:-true}" = "true" ]; then
    echo "🌱 Seeding database..."
    if [ -n "$TSX_BIN" ] && [ -f "$DB_PKG/prisma/seed.ts" ]; then
      node "$TSX_BIN" prisma/seed.ts || echo "Seed skipped"
    fi
  fi
else
  echo "⚠️ Prisma CLI not found, skipping migrations"
fi

echo "🚀 Starting API..."
cd /app
exec node dist/main.js
