import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { context, propagation, ROOT_CONTEXT, trace } from '@opentelemetry/api'
import { describe, expect, it } from 'vitest'
import { createTelemetry } from '../src'

describe('telemetry-otel', () => {
  it('exporte en OTLP/HTTP les spans rattachés à la trace appelante', async () => {
    const received: any[] = []
    const collector = createServer(async (req, res) => {
      const chunks: Buffer[] = []
      for await (const c of req) chunks.push(c as Buffer)
      received.push({ path: req.url, key: req.headers['x-key'], body: JSON.parse(Buffer.concat(chunks).toString()) })
      res.writeHead(200, { 'content-type': 'application/json' }).end('{}')
    })
    await new Promise<void>((r) => collector.listen(0, '127.0.0.1', r))
    const telemetry = createTelemetry({ endpoint: `http://127.0.0.1:${(collector.address() as AddressInfo).port}/v1/traces`, serviceName: 'test', headers: { 'x-key': 'k' } })

    const traceId = '4bf92f3577b34da6a3ce929d0e0e4736'
    const incoming = propagation.extract(ROOT_CONTEXT, { traceparent: `00-${traceId}-00f067aa0ba902b7-01` })
    context.with(incoming, () => trace.getTracer('t').startActiveSpan('connector.action', (span) => span.end()))
    await telemetry.shutdown()
    collector.close()

    expect(received[0]).toMatchObject({ path: '/v1/traces', key: 'k' })
    const span = received[0].body.resourceSpans[0].scopeSpans[0].spans[0]
    expect(span).toMatchObject({ name: 'connector.action', traceId, parentSpanId: '00f067aa0ba902b7' })
  })

  it('rejette une configuration invalide', () => {
    expect(() => createTelemetry({ endpoint: 'grpc://x' })).toThrow()
  })
})
