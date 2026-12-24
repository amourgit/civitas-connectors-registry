#!/usr/bin/env node
// Test de charge : N exécutions d'un connecteur réel dans des workers isolés ; vérifie l'absence de fuite et d'exécution orpheline.
//   node tools/stress.mjs [N] [concurrence]
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const require = createRequire(import.meta.url)
const { ConnectorRegistry, ConnectorRuntime, Executor, createInMemoryPorts } = require('../packages/registry/dist/src')
const here = path.dirname(fileURLToPath(import.meta.url))
const N = Number(process.argv[2] ?? 200), C = Number(process.argv[3] ?? 8)
const registry = ConnectorRegistry.fromRepositoryRoot(path.resolve(here, '..'))
const executor = new Executor({ limits: { maxConcurrent: C, maxQueue: N } })
const runtime = new ConnectorRuntime(registry, () => createInMemoryPorts(), { executor })
const rss = () => Math.round(process.memoryUsage().rss / 1048576)
;await (async () => {
  const before = rss(), started = Date.now()
  let ok = 0, failed = 0
  await Promise.all(Array.from({ length: N }, async (_, i) => {
    try { const r = await runtime.executeAction({ connector: 'math-helper', action: 'addition_math', input: { first_number: i, second_number: 1 } }); if (r.output === i + 1) ok++; else failed++ }
    catch { failed++ }
  }))
  const ms = Date.now() - started
  console.log(JSON.stringify({ N, concurrency: C, ok, failed, seconds: +(ms / 1000).toFixed(1), perSecond: +(N / (ms / 1000)).toFixed(1), rssMbBefore: before, rssMbAfter: rss(), inflight: executor.inflight, queued: executor.queued }))
  process.exit(failed ? 1 : 0)
})()
