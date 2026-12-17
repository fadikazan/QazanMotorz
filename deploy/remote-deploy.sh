#!/bin/bash
# Pull main on the server, build, migrate, and restart the native services.
set -euo pipefail

export PATH="/opt/node-v26/bin:/usr/local/bin:/usr/bin:/bin"
APP="/opt/qazanmotors/app"
ENV_FILE="/opt/qazanmotors/shared.env"
RUN_USER="qazanmotors"

if [ ! -d "$APP/.git" ]; then
  echo "Repository is missing at $APP"
  exit 1
fi
if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE"
  exit 1
fi

cd "$APP"
git -c safe.directory="$APP" fetch --depth 1 origin main
git -c safe.directory="$APP" reset --hard origin/main

install -d -o "$RUN_USER" -g "$RUN_USER" "$APP/uploads"

sudo -u "$RUN_USER" -H bash -lc "
  set -euo pipefail
  export PATH=/opt/node-v26/bin:\$PATH
  cd '$APP'
  set -a
  source '$ENV_FILE'
  set +a
  corepack enable
  corepack prepare pnpm@9.15.0 --activate
  pnpm install --frozen-lockfile
  pnpm db:generate
  pnpm db:migrate
  pnpm build
"

systemctl restart qazan-api qazan-web qazan-admin qazan-worker
sleep 2
systemctl is-active qazan-api qazan-web qazan-admin qazan-worker
curl -fsS http://127.0.0.1:4410/v1/health
echo
echo "Deployed $(git rev-parse --short HEAD)"
