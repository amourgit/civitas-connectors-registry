#!/bin/sh
# Qdrant jetable sur 127.0.0.1:6333. QDRANT : chemin du binaire (défaut : qdrant).
set -e
rm -rf /tmp/qdrant-dev; mkdir -p /tmp/qdrant-dev; cd /tmp/qdrant-dev
QDRANT__SERVICE__HOST=127.0.0.1 QDRANT__SERVICE__API_KEY=cle-de-test QDRANT__TELEMETRY_DISABLED=true nohup "${QDRANT:-qdrant}" >/tmp/qdrant.log 2>&1 &
echo $! >/tmp/qdrant.pid
for i in $(seq 40); do curl -sf http://127.0.0.1:6333/healthz >/dev/null && exit 0; sleep 0.5; done
tail /tmp/qdrant.log; exit 1
