#!/bin/sh
# MongoDB jetable avec authentification sur 127.0.0.1:27099. MONGOD : chemin du binaire (défaut : mongod).
set -e
d=/tmp/mongodb-dev; rm -rf $d; mkdir -p $d
nohup "${MONGOD:-mongod}" --auth --dbpath $d --bind_ip 127.0.0.1 --port 27099 >/tmp/mongod.log 2>&1 &
echo $! >/tmp/mongod.pid
# Premier compte créé par l'exception « localhost ».
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT/connectors/community/mongodb" && node -e "
const { MongoClient } = require('mongodb')
;(async () => {
  const c = new MongoClient('mongodb://127.0.0.1:27099/?directConnection=true', { serverSelectionTimeoutMS: 20000 })
  await c.db('admin').command({ createUser: 'registry', pwd: 'p@ss:word/1', roles: ['root'] })
  await c.close()
})().catch((e) => { console.error(e.message); process.exit(1) })
"
