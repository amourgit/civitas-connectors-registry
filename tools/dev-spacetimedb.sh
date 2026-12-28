#!/bin/sh
# SpacetimeDB jetable (développement et CI) sur 127.0.0.1:3300, avec le module de test publié sous « civitas-test ».
set -e
VERSION=v2.19.0
S=${SPACETIMEDB_HOME:-/tmp/stdb}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
if [ ! -x "$S/spacetimedb-standalone" ]; then
  mkdir -p "$S"
  curl -sfL "https://github.com/clockworklabs/SpacetimeDB/releases/download/$VERSION/spacetime-x86_64-unknown-linux-gnu.tar.gz" | tar xz -C "$S"
fi
(cd "$ROOT/tools/spacetimedb-module" && npm ci --workspaces=false --no-audit --no-fund >/dev/null)
rm -rf /tmp/stdb-data
nohup "$S/spacetimedb-standalone" start --data-dir /tmp/stdb-data --jwt-key-dir /tmp/stdb-keys --listen-addr 127.0.0.1:3300 >/tmp/stdb.log 2>&1 &
echo $! >/tmp/stdb.pid
for i in $(seq 60); do curl -sf http://127.0.0.1:3300/v1/ping >/dev/null && break; sleep 0.5; done
"$S/spacetimedb-cli" --root-dir /tmp/stdb-cli publish -s http://127.0.0.1:3300 -p "$ROOT/tools/spacetimedb-module" --anonymous -y civitas-test
