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

if [ ! -x /opt/qazanmotors/tools/node_modules/.bin/pnpm ]; then
  mkdir -p /opt/qazanmotors/tools
  npm install --prefix /opt/qazanmotors/tools pnpm@9.15.0
  chown -R "$RUN_USER:$RUN_USER" /opt/qazanmotors/tools
fi

sudo -u "$RUN_USER" -H bash -lc "
  set -euo pipefail
  export PATH=/opt/qazanmotors/tools/node_modules/.bin:/opt/node-v26/bin:\$PATH
  cd '$APP'
  set -a
  source '$ENV_FILE'
  set +a
  export NODE_ENV=development
  export CI=true
  pnpm install --frozen-lockfile
  pnpm db:generate
  pnpm --filter @qazan/db exec prisma db push --skip-generate
  pnpm build
"

cp "$APP/deploy/systemd/"*.service /etc/systemd/system/
systemctl daemon-reload
systemctl restart qazan-api qazan-web qazan-admin qazan-worker
sleep 2
systemctl is-active qazan-api qazan-web qazan-admin qazan-worker
curl -fsS http://127.0.0.1:4410/v1/health
echo
echo "Deployed $(git rev-parse --short HEAD)"
