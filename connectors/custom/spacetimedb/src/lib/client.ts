export type SpacetimeSettings = {
  baseUrl: string
  database: string
  token: string
  /** Liste fermée, séparée par des virgules. Vide : tous les reducers. */
  allowedReducers?: string
}

const NAME = /^[A-Za-z0-9_][A-Za-z0-9_-]{0,127}$/

export async function request(settings: SpacetimeSettings, path: string, init: { method?: 'GET' | 'POST'; body?: string; contentType?: string } = {}): Promise<string> {
  if (!/^https?:\/\//i.test(settings.baseUrl)) throw new Error('URL SpacetimeDB invalide')
  if (!NAME.test(settings.database)) throw new Error('Nom ou identité de base invalide')
  // Sans jeton, le serveur attribuerait une identité anonyme à chaque appel.
  if (!settings.token) throw new Error('Jeton SpacetimeDB requis')
  const url = `${settings.baseUrl.replace(/\/+$/, '')}/v1/database/${settings.database}/${path}`
  const res = await fetch(url, {
    method: init.method ?? 'GET',
    headers: { authorization: `Bearer ${settings.token}`, ...(init.contentType ? { 'content-type': init.contentType } : {}) },
    body: init.body,
    // Une redirection emporterait le jeton vers un autre serveur.
    redirect: 'error',
    signal: AbortSignal.timeout(20_000),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`SpacetimeDB ${res.status} : ${text.slice(0, 500)}`)
  return text
}
