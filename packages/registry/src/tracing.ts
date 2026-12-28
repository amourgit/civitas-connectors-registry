/**
 * Traces par l'API OpenTelemetry standard : sans SDK enregistré (cas par défaut), tout est sans effet.
 * Aucune entrée, sortie, authentification ni message d'erreur dans les spans : uniquement des identifiants et un code.
 */
import type { IncomingHttpHeaders } from 'node:http'
import { context, propagation, ROOT_CONTEXT, SpanStatusCode, trace } from '@opentelemetry/api'
import { RegistryError } from './errors'
import type { Job } from './operations'

/** Rattache le traitement à la trace de l'appelant (en-tête W3C `traceparent`). */
export function continueTrace<T>(headers: IncomingHttpHeaders, run: () => T): T {
  return context.with(propagation.extract(ROOT_CONTEXT, headers), run)
}

export function traceJob<T>(job: Job, run: () => Promise<T>): Promise<T> {
  const operation = 'action' in job ? job.action : 'trigger' in job ? job.trigger : undefined
  return trace.getTracer('connector-registry').startActiveSpan(`connector.${job.kind}`, async (span) => {
    span.setAttributes({
      'connector.name': job.connector.split('@')[0] as string,
      'connector.kind': job.kind,
      ...(operation ? { 'connector.operation': operation } : {}),
      ...('requestId' in job && job.requestId ? { 'request.id': job.requestId } : {}),
    })
    try {
      return await run()
    } catch (error) {
      const code = error instanceof RegistryError ? error.code : 'EXECUTION_FAILED'
      span.setStatus({ code: SpanStatusCode.ERROR })
      span.setAttribute('error.type', code)
      throw error
    } finally {
      span.end()
    }
  })
}
