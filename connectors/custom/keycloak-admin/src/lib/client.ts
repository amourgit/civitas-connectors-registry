export type KeycloakSettings = { baseUrl: string; realm: string; clientId: string; clientSecret: string }

type Call = { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; query?: Record<string, string | number | boolean | undefined>; body?: unknown }

/** Identifiant Keycloak : interdit toute évasion de chemin dans l'URL d'administration. */
export function id(value: string): string {
  if (!/^[A-Za-z0-9-]{1,64}$/.test(value)) throw new Error(`Identifiant invalide : « ${value} »`)
  return value
}

/** Jeton du compte de service puis appels à l'API d'administration du seul royaume configuré. */
export async function session(settings: KeycloakSettings) {
  if (!/^https?:\/\//i.test(settings.baseUrl)) throw new Error('URL Keycloak invalide')
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(settings.realm)) throw new Error('Nom de royaume invalide')
  const base = settings.baseUrl.replace(/\/+$/, '')
  // Redirections refusées : le secret et le jeton ne doivent pas partir ailleurs.
  const send = (url: string, init: RequestInit) => fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(15_000) })

  const login = await send(`${base}/realms/${settings.realm}/protocol/openid-connect/token`, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: settings.clientId, client_secret: settings.clientSecret }),
  })
  if (!login.ok) throw new Error(`Authentification Keycloak refusée (${login.status})`)
  const { access_token: token } = (await login.json()) as { access_token: string }

  return async function call(path: string, { method = 'GET', query, body }: Call = {}) {
    const url = new URL(`${base}/admin/realms/${settings.realm}/${path}`)
    for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
    const res = await send(url.toString(), {
      method,
      headers: { authorization: `Bearer ${token}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (!res.ok) {
      // Seul le message du serveur est repris : la requête (mot de passe) n'apparaît jamais dans l'erreur.
      const detail = ((await res.json().catch(() => ({}))) as { errorMessage?: string; error?: string })
      throw new Error(`Keycloak ${res.status} : ${detail.errorMessage ?? detail.error ?? 'requête refusée'}`)
    }
    const text = await res.text()
    return { data: (text ? JSON.parse(text) : null) as any, location: res.headers.get('location') }
  }
}
