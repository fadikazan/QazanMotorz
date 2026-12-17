set -euo pipefail

PHASE="${IMPORT_PHASE:-}"
TOKEN="${QAZAN_IMPORT_TOKEN:-}"
DIR="/var/tmp/qazan-import"
APP="/opt/qazanmotors/app"
ENV_FILE="/opt/qazanmotors/shared.env"
RUN_USER="qazanmotors"
PORT="18741"
MARK_BEGIN="# BEGIN QAZAN IMPORT"
MARK_END="# END QAZAN IMPORT"

if [ -z "$TOKEN" ] || [ "${#TOKEN}" -lt 32 ]; then
  echo "import token missing"
  exit 1
fi

cleanup_receiver() {
  if [ -f "$DIR/receiver.pid" ]; then
    kill "$(cat "$DIR/receiver.pid")" 2>/dev/null || true
    rm -f "$DIR/receiver.pid"
  fi
  python3 - <<'PY'
from pathlib import Path
begin = "# BEGIN QAZAN IMPORT"
end = "# END QAZAN IMPORT"
roots = [Path("/etc/apache2/sites-enabled"), Path("/etc/apache2/sites-available"), Path("/etc/apache2/conf-enabled")]
seen = set()
for root in roots:
    if not root.exists():
        continue
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        real = path.resolve()
        if real in seen:
            continue
        seen.add(real)
        text = real.read_text(errors="ignore")
        if begin not in text:
            continue
        out = []
        skip = False
        for line in text.splitlines(True):
            if begin in line:
                skip = True
                continue
            if skip:
                if end in line:
                    skip = False
                continue
            out.append(line)
        real.write_text("".join(out))
        print(f"removed import proxy from {real}")
PY
  if command -v apache2ctl >/dev/null 2>&1; then
    apache2ctl configtest
    systemctl reload apache2
  fi
}

if [ "$PHASE" = "cleanup" ]; then
  cleanup_receiver
  rm -rf "$DIR"
  echo "cleanup done"
  exit 0
fi

if [ "$PHASE" = "prepare" ]; then
  install -d -m 700 "$DIR"
  printf '%s' "$TOKEN" > "$DIR/token"
  chmod 600 "$DIR/token"
  df -h / /var/tmp | sed -n '1,5p'
  cat > "$DIR/receiver.py" <<'PY'
#!/usr/bin/env python3
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path("/var/tmp/qazan-import")
TOKEN = (ROOT / "token").read_text().strip()
ALLOWED = {"local.dump", "uploads-extra.tar", "cars-uploads.tar", "ads.tar"}

class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        return

    def _auth(self):
        got = self.headers.get("X-Import-Token", "")
        if got != TOKEN:
            self.send_response(401)
            self.end_headers()
            self.wfile.write(b"unauthorized")
            return False
        return True

    def do_GET(self):
        if not self._auth():
            return
        if self.path.split("?", 1)[0] != "/health":
            self.send_response(404)
            self.end_headers()
            return
        body = b'{"ok":true}'
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_PUT(self):
        if not self._auth():
            return
        name = self.path.split("?", 1)[0].lstrip("/")
        if name not in ALLOWED:
            self.send_response(404)
            self.end_headers()
            return
        length = int(self.headers.get("Content-Length", "0"))
        offset = int(self.headers.get("X-Offset", "0"))
        if length < 0 or length > 40_000_000 or offset < 0:
            self.send_response(413)
            self.end_headers()
            return
        path = ROOT / name
        mode = "r+b" if path.exists() and offset > 0 else "wb"
        if offset == 0:
            mode = "wb"
        elif not path.exists() or path.stat().st_size != offset:
            self.send_response(409)
            self.end_headers()
            self.wfile.write(b"offset mismatch")
            return
        remaining = length
        with path.open(mode) as fh:
            if offset:
                fh.seek(offset)
            while remaining:
                chunk = self.rfile.read(min(1024 * 1024, remaining))
                if not chunk:
                    break
                fh.write(chunk)
                remaining -= len(chunk)
        size = path.stat().st_size
        body = f'{{"ok":true,"size":{size}}}'.encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 18741), Handler)
    server.serve_forever()
PY
  chmod 700 "$DIR/receiver.py"
  if [ -f "$DIR/receiver.pid" ]; then
    kill "$(cat "$DIR/receiver.pid")" 2>/dev/null || true
  fi
  nohup python3 "$DIR/receiver.py" >"$DIR/receiver.log" 2>&1 &
  echo $! > "$DIR/receiver.pid"
  sleep 1
  curl -fsS -H "X-Import-Token: $TOKEN" "http://127.0.0.1:${PORT}/health" >/dev/null

  python3 - <<'PY'
from pathlib import Path
begin = "# BEGIN QAZAN IMPORT"
end = "# END QAZAN IMPORT"
block = """    # BEGIN QAZAN IMPORT
    ProxyPass /_qazan_import/ http://127.0.0.1:18741/
    ProxyPassReverse /_qazan_import/ http://127.0.0.1:18741/
    <Location /_qazan_import/>
        ProxyPreserveHost Off
    </Location>
    # END QAZAN IMPORT
"""
roots = [Path("/etc/apache2/sites-enabled"), Path("/etc/apache2/sites-available")]
changed = 0
seen = set()
for root in roots:
    if not root.exists():
        continue
    for path in root.iterdir():
        if not path.is_file() and not path.is_symlink():
            continue
        real = path.resolve()
        if real in seen or not real.is_file():
            continue
        seen.add(real)
        text = real.read_text(errors="ignore")
        if "qazanmotors.com" not in text:
            continue
        if begin in text:
            cleaned = []
            skip = False
            for line in text.splitlines(True):
                if begin in line:
                    skip = True
                    continue
                if skip:
                    if end in line:
                        skip = False
                    continue
                cleaned.append(line)
            text = "".join(cleaned)
            print(f"replaced previous import proxy in {real}")
        lines = text.splitlines(True)
        out = []
        inserted = 0
        for line in lines:
            stripped = line.strip()
            if stripped.startswith("ProxyPass / ") or stripped.startswith("ProxyPass /http") or stripped == "ProxyPass / http://127.0.0.1:3410/" or stripped.startswith("ProxyPass / http://127.0.0.1:341"):
                out.append(block)
                inserted += 1
            out.append(line)
        if inserted == 0:
            raise SystemExit(f"no catch-all ProxyPass in {real}")
        real.write_text("".join(out))
        print(f"inserted import proxy into {real} x{inserted}")
        changed += 1
if changed == 0:
    raise SystemExit("no qazan apache vhost found")
PY
  apache2ctl configtest
  systemctl reload apache2
  echo "prepare ready"
  exit 0
fi

if [ "$PHASE" = "assets" ]; then
  trap cleanup_receiver EXIT
  test -f "$DIR/ads.tar"
  python3 - <<'PY'
from pathlib import Path
size = Path("/var/tmp/qazan-import/ads.tar").stat().st_size
print("ads.tar", size)
if size < 1_000_000:
    raise SystemExit("ads.tar too small")
PY
  STAGE="/var/tmp/qazan-ads-stage"
  rm -rf "$STAGE"
  mkdir -p "$STAGE"
  tar -xf "$DIR/ads.tar" -C "$STAGE"
  test -f "$STAGE/ads/hero/cayman-miami-blue-hero.webp"
  install -d -m 755 /opt/qazanmotors/shared/web-ads
  rm -rf /opt/qazanmotors/shared/web-ads
  mkdir -p /opt/qazanmotors/shared/web-ads
  cp -a "$STAGE/ads/." /opt/qazanmotors/shared/web-ads/
  install -d -o "$RUN_USER" -g "$RUN_USER" "$APP/apps/web/public/ads"
  rm -rf "$APP/apps/web/public/ads"
  mkdir -p "$APP/apps/web/public/ads"
  cp -a /opt/qazanmotors/shared/web-ads/. "$APP/apps/web/public/ads/"
  chown -R "$RUN_USER:$RUN_USER" /opt/qazanmotors/shared/web-ads "$APP/apps/web/public/ads"
  echo "ads_files $(find "$APP/apps/web/public/ads" -type f | wc -l)"
  systemctl restart qazan-web
  ok=0
  for _ in 1 2 3 4 5 6 7 8 9 10 11 12; do
    if curl -fsS -o /dev/null "http://127.0.0.1:3410/ads/hero/cayman-miami-blue-hero.webp"; then
      ok=1
      break
    fi
    sleep 2
  done
  test "$ok" = 1
  rm -rf "$STAGE" "$DIR/ads.tar"
  echo "assets ready"
  exit 0
fi

if [ "$PHASE" != "finish" ]; then
  echo "unknown phase"
  exit 1
fi

trap cleanup_receiver EXIT

test -f "$DIR/local.dump"
test -f "$DIR/uploads-extra.tar"
test -f "$DIR/cars-uploads.tar"
python3 - <<'PY'
from pathlib import Path
root = Path("/var/tmp/qazan-import")
for name, minimum in (("local.dump", 10000), ("uploads-extra.tar", 1000), ("cars-uploads.tar", 1000000)):
    size = (root / name).stat().st_size
    print(name, size)
    if size < minimum:
        raise SystemExit(f"{name} too small")
PY

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

install -d -m 700 /opt/qazanmotors/backups
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP="/opt/qazanmotors/backups/pre-import-${STAMP}.dump"
python3 - <<PY
import os, subprocess, urllib.parse
url = os.environ["DATABASE_URL"]
parsed = urllib.parse.urlparse(url)
env = os.environ.copy()
if parsed.password:
    env["PGPASSWORD"] = urllib.parse.unquote(parsed.password)
cmd = [
    "pg_dump",
    "-h", parsed.hostname or "127.0.0.1",
    "-p", str(parsed.port or 5432),
    "-U", urllib.parse.unquote(parsed.username or "postgres"),
    "-d", (parsed.path or "/").lstrip("/"),
    "-Fc",
    "-f", "$BACKUP",
]
subprocess.check_call(cmd, env=env)
print("backup", "$BACKUP")
PY

systemctl stop qazan-api qazan-worker || true
python3 - <<'PY'
import os, subprocess, urllib.parse
url = os.environ["DATABASE_URL"]
parsed = urllib.parse.urlparse(url)
env = os.environ.copy()
if parsed.password:
    env["PGPASSWORD"] = urllib.parse.unquote(parsed.password)
base = [
    "-h", parsed.hostname or "127.0.0.1",
    "-p", str(parsed.port or 5432),
    "-U", urllib.parse.unquote(parsed.username or "postgres"),
    "-d", (parsed.path or "/").lstrip("/"),
]
proc = subprocess.run(["pg_restore", *base, "--clean", "--if-exists", "--no-owner", "--no-acl", "/var/tmp/qazan-import/local.dump"], env=env)
# pg_restore returns 1 when it finishes with warnings
if proc.returncode not in (0, 1):
    raise SystemExit(proc.returncode)
print("restore done", proc.returncode)
PY

python3 - <<'PY'
import os, subprocess, urllib.parse
url = os.environ["DATABASE_URL"]
parsed = urllib.parse.urlparse(url)
env = os.environ.copy()
if parsed.password:
    env["PGPASSWORD"] = urllib.parse.unquote(parsed.password)
sql = r"""
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT table_name, column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND data_type IN ('text', 'character varying', 'json', 'jsonb')
  LOOP
    EXECUTE format(
      'UPDATE %I SET %I = replace(replace(%I::text, %L, %L), %L, %L)::%s WHERE %I::text LIKE %L OR %I::text LIKE %L',
      r.table_name, r.column_name, r.column_name,
      'http://localhost:4000', 'https://qazanmotors.com',
      'http://127.0.0.1:4000', 'https://qazanmotors.com',
      CASE WHEN r.data_type IN ('json', 'jsonb') THEN r.data_type ELSE 'text' END,
      r.column_name, '%localhost:4000%',
      r.column_name, '%127.0.0.1:4000%'
    );
  END LOOP;
END $$;
SELECT 'cars', count(*) FROM cars;
SELECT 'images', count(*) FROM car_images;
SELECT 'localhost_images', count(*) FROM car_images WHERE url LIKE '%localhost%';
"""
cmd = [
    "psql",
    "-h", parsed.hostname or "127.0.0.1",
    "-p", str(parsed.port or 5432),
    "-U", urllib.parse.unquote(parsed.username or "postgres"),
    "-d", (parsed.path or "/").lstrip("/"),
    "-v", "ON_ERROR_STOP=1",
    "-c", sql,
]
subprocess.check_call(cmd, env=env)
PY

install -d -o "$RUN_USER" -g "$RUN_USER" "$APP/uploads"
tar -xf "$DIR/uploads-extra.tar" -C "$APP/uploads"
tar -xf "$DIR/cars-uploads.tar" -C "$APP/uploads"
chown -R "$RUN_USER:$RUN_USER" "$APP/uploads"
echo "cars_files $(find "$APP/uploads/cars" -type f | wc -l)"

systemctl start qazan-api qazan-worker
ok=0
for _ in 1 2 3 4 5 6 7 8 9 10 11 12; do
  if curl -fsS http://127.0.0.1:4410/v1/health >/dev/null; then
    ok=1
    break
  fi
  sleep 2
done
test "$ok" = 1
python3 - <<'PY'
import json, urllib.request
cars = json.load(urllib.request.urlopen("http://127.0.0.1:4410/v1/cars?limit=50", timeout=20))
plates = json.load(urllib.request.urlopen("http://127.0.0.1:4410/v1/plates", timeout=20))
print("cars_total", (cars.get("meta") or {}).get("total"), "page", len(cars.get("data") or []))
print("plates", len(plates) if isinstance(plates, list) else "unexpected")
covers = [(c.get("cover") or "") for c in (cars.get("data") or [])]
print("localhost_covers", sum("localhost" in c for c in covers))
print("upload_covers", sum("/uploads/cars/" in c for c in covers))
PY

cleanup_receiver
rm -f "$DIR/local.dump" "$DIR/uploads-extra.tar" "$DIR/cars-uploads.tar" "$DIR/token" "$DIR/receiver.py"
echo "finish done"
