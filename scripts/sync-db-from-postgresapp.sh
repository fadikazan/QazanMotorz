#!/usr/bin/env bash
# استعادة آخر نسخة من qazan_motors من Postgres.app إلى قاعدة التشغيل (DATABASE_URL).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$ROOT/.env"
SYNC_PORT="${QAZAN_SYNC_PORT:-5434}"
DUMP_FILE="${TMPDIR:-/tmp}/qazan_motors_latest.dump"

log() { printf '%s\n' "$*"; }
warn() { printf '⚠️  %s\n' "$*" >&2; }
die() { printf '❌ %s\n' "$*" >&2; exit 1; }

load_env() {
  if [[ -f "$ENV_FILE" ]]; then
    set -a
    # shellcheck disable=SC1090
    source "$ENV_FILE"
    set +a
  fi
}

find_pg_bin() {
  local candidate
  for candidate in \
    "/Users/fadikazan/Applications/Postgres.app/Contents/Versions"/*/bin \
    "/Applications/Postgres.app/Contents/Versions"/*/bin; do
    if [[ -x "$candidate/pg_ctl" ]]; then
      printf '%s' "$candidate"
      return 0
    fi
  done
  if command -v pg_ctl >/dev/null 2>&1; then
    dirname "$(command -v pg_ctl)"
    return 0
  fi
  return 1
}

find_pgdata() {
  local candidate
  for candidate in \
    "$HOME/Library/Application Support/Postgres/var-18" \
    "$HOME/Library/Application Support/Postgres/var-17" \
    "$HOME/Library/Application Support/Postgres/var-16"; do
    if [[ -f "$candidate/PG_VERSION" ]]; then
      printf '%s' "$candidate"
      return 0
    fi
  done
  return 1
}

parse_db_url() {
  local url="$1"
  if [[ "$url" =~ postgresql://([^:]+):([^@]*)@([^:/]+):([0-9]+)/([^?]+) ]]; then
    DB_USER="${BASH_REMATCH[1]}"
    DB_PASS="${BASH_REMATCH[2]}"
    DB_HOST="${BASH_REMATCH[3]}"
    DB_PORT="${BASH_REMATCH[4]}"
    DB_NAME="${BASH_REMATCH[5]}"
    return 0
  fi
  die "DATABASE_URL غير مدعوم في .env"
}

db_stats() {
  local host="$1" port="$2" user="$3" pass="$4" db="$5"
  PGPASSWORD="$pass" psql -h "$host" -p "$port" -U "$user" -d "$db" -tA -c \
    "SELECT count(*)::text || '|' || coalesce(max(updated_at)::text, '') FROM cars;" 2>/dev/null \
    || printf '0|'
}

started_temp_pg=0
cleanup() {
  if [[ "$started_temp_pg" == "1" && -n "${PG_BIN:-}" && -n "${PGDATA:-}" ]]; then
    "$PG_BIN/pg_ctl" -D "$PGDATA" -m fast stop >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

main() {
  load_env
  parse_db_url "${DATABASE_URL:-postgresql://qazan:qazan_secret@localhost:5432/qazan_motors?schema=public}"

  PG_BIN="$(find_pg_bin || true)"
  PGDATA="$(find_pgdata || true)"
  if [[ -z "$PG_BIN" || -z "$PGDATA" ]]; then
    warn "Postgres.app غير موجود — سيتم استخدام قاعدة التشغيل الحالية كما هي."
    exit 0
  fi

  if lsof -nP -iTCP:"$SYNC_PORT" -sTCP:LISTEN >/dev/null 2>&1; then
    warn "المنفذ $SYNC_PORT مشغول — تخطّي المزامنة من Postgres.app."
    exit 0
  fi

  log "🔎 التحقق من آخر نسخة في Postgres.app..."
  "$PG_BIN/pg_ctl" -D "$PGDATA" -o "-p $SYNC_PORT" -l "${TMPDIR:-/tmp}/qazan-sync-pg.log" start >/dev/null
  started_temp_pg=1
  sleep 2

  local source_stats target_stats source_count target_count source_updated target_updated
  source_stats="$(db_stats 127.0.0.1 "$SYNC_PORT" qazan "$DB_PASS" "$DB_NAME")"
  target_stats="$(db_stats "$DB_HOST" "$DB_PORT" "$DB_USER" "$DB_PASS" "$DB_NAME")"

  source_count="${source_stats%%|*}"
  target_count="${target_stats%%|*}"
  source_updated="${source_stats#*|}"
  target_updated="${target_stats#*|}"

  log "   Postgres.app: $source_count سيارة${source_updated:+ (آخر تحديث $source_updated)}"
  log "   قاعدة التشغيل: $target_count سيارة${target_updated:+ (آخر تحديث $target_updated)}"

  local should_sync=0
  if [[ "$source_count" -gt "$target_count" ]]; then
    should_sync=1
  elif [[ "$source_count" -eq "$target_count" && -n "$source_updated" && -n "$target_updated" && "$source_updated" > "$target_updated" ]]; then
    should_sync=1
  elif [[ "$target_count" -le 3 && "$source_count" -gt 3 ]]; then
    should_sync=1
  fi

  if [[ "$should_sync" -ne 1 ]]; then
    log "✅ قاعدة التشغيل محدّثة — لا حاجة للمزامنة."
    exit 0
  fi

  log "📦 استعادة آخر نسخة ($source_count سيارة) من Postgres.app..."
  PGPASSWORD="$DB_PASS" "$PG_BIN/pg_dump" \
    -h 127.0.0.1 -p "$SYNC_PORT" -U qazan -d "$DB_NAME" \
    --no-owner --no-acl -Fc -f "$DUMP_FILE"

  local super_pass="${PG_SUPER_PASSWORD:-tayseer_dev}"
  PGPASSWORD="$super_pass" psql -h "$DB_HOST" -p "$DB_PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 <<SQL
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE datname = '$DB_NAME' AND pid <> pg_backend_pid();
DROP DATABASE IF EXISTS "$DB_NAME";
CREATE DATABASE "$DB_NAME" OWNER "$DB_USER";
SQL

  PGPASSWORD="$DB_PASS" "$PG_BIN/pg_restore" \
    -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
    --no-owner --no-acl "$DUMP_FILE"

  rm -f "$DUMP_FILE"
  log "✅ تمت الاستعادة — $source_count سيارة جاهزة للتشغيل."
}

main "$@"
