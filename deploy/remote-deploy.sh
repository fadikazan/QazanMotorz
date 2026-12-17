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

restore_web_ads() {
  if [ -f /opt/qazanmotors/shared/web-ads/hero/cayman-miami-blue-hero.webp ]; then
    install -d -o "$RUN_USER" -g "$RUN_USER" "$APP/apps/web/public/ads"
    cp -a /opt/qazanmotors/shared/web-ads/. "$APP/apps/web/public/ads/"
    chown -R "$RUN_USER:$RUN_USER" "$APP/apps/web/public/ads"
    echo "restored web ads"
  fi
}
restore_web_ads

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

restore_web_ads

cp "$APP/deploy/systemd/"*.service /etc/systemd/system/
systemctl daemon-reload
systemctl restart qazan-api qazan-web qazan-admin qazan-worker
systemctl is-active qazan-api qazan-web qazan-admin qazan-worker
ok=0
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fsS http://127.0.0.1:4410/v1/health; then
    ok=1
    break
  fi
  sleep 3
done
echo
test "$ok" = 1
echo "Deployed $(git rev-parse --short HEAD)"
