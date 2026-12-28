import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'
import { resourceFromAttributes } from '@opentelemetry/resources'
import { BatchSpanProcessor, ParentBasedSampler, TraceIdRatioBasedSampler } from '@opentelemetry/sdk-trace-base'
import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node'
import { z } from 'zod'

const Options = z.strictObject({
  /** URL OTLP/HTTP complète, ex. `http://collecteur:4318/v1/traces`. */
  endpoint: z.string().regex(/^https?:\/\//),
  serviceName: z.string().default('connector-registry'),
  headers: z.record(z.string(), z.string()).default({}),
  /** Part des nouvelles traces conservées ; la décision de l'appelant est respectée. */
  sampleRatio: z.number().min(0).max(1).default(1),
})

/** Enregistre le traceur global (contexte asynchrone et propagation W3C). À appeler une seule fois. */
export function createTelemetry(raw: unknown): { shutdown(): Promise<void> } {
  const options = Options.parse(raw)
  const provider = new NodeTracerProvider({
    resource: resourceFromAttributes({ 'service.name': options.serviceName }),
    sampler: new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(options.sampleRatio) }),
    spanProcessors: [new BatchSpanProcessor(new OTLPTraceExporter({ url: options.endpoint, headers: options.headers, timeoutMillis: 5000 }))],
  })
  provider.register()
  return { shutdown: () => provider.shutdown() }
}
