/**
 * Nom sous lequel le registre s'identifie auprès des services tiers (User-Agent, noms de webhooks, libellés).
 * Configurable : variable d'environnement `CONNECTORS_CLIENT_NAME`.
 */
export const CLIENT_NAME: string = process.env['CONNECTORS_CLIENT_NAME'] ?? 'connector-registry';

export function clientUserAgent(version?: string): string {
  return version ? `${CLIENT_NAME}/${version}` : CLIENT_NAME;
}
