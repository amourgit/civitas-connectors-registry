import client from 'prom-client'
import type { Executor } from './executor'

export type Metrics = {
  registry: client.Registry
  observe(event: { connector: string; kind: string; status: string; durationMs: number; registry?: string }): void
  render(): Promise<string>
  contentType: string
}

/** Métriques Prometheus : exécutions, durées, charge. Registre isolé (pas de collecte globale du processus hôte). */
export function createMetrics(executor?: Executor): Metrics {
  const registry = new client.Registry()
  client.collectDefaultMetrics({ register: registry, prefix: 'registry_' })
  const executions = new client.Counter({ name: 'registry_executions_total', help: 'Exécutions par connecteur, type et issue', labelNames: ['registry', 'connector', 'kind', 'status'], registers: [registry] })
  const duration = new client.Histogram({ name: 'registry_execution_duration_seconds', help: 'Durée des exécutions', labelNames: ['kind'], buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30, 60, 300], registers: [registry] })
  new client.Gauge({ name: 'registry_executions_inflight', help: 'Exécutions en cours', registers: [registry], collect() { this.set(executor?.inflight ?? 0) } })
  new client.Gauge({ name: 'registry_executions_queued', help: 'Exécutions en attente', registers: [registry], collect() { this.set(executor?.queued ?? 0) } })
  return {
    registry,
    contentType: registry.contentType,
    observe: ({ connector, kind, status, durationMs, registry: reg }) => {
      executions.inc({ registry: reg ?? 'default', connector, kind, status })
      duration.observe({ kind }, durationMs / 1000)
    },
    render: () => registry.metrics(),
  }
}
