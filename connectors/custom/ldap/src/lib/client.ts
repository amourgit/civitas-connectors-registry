import { Client } from 'ldapts'

export type LdapSettings = { url: string; bindDn: string; password: string; baseDn: string; allowPlaintext?: boolean }

/** Client lié. Sur `ldap://`, StartTLS est imposé sauf autorisation explicite. */
export async function connect(settings: LdapSettings): Promise<Client> {
  if (!/^ldaps?:\/\//i.test(settings.url)) throw new Error('URL LDAP invalide')
  // Un mot de passe vide ouvrirait une liaison anonyme.
  if (!settings.bindDn || !settings.password) throw new Error('DN de liaison et mot de passe requis')
  const client = new Client({ url: settings.url, timeout: 10_000, connectTimeout: 5_000 })
  try {
    if (/^ldap:/i.test(settings.url) && !settings.allowPlaintext) await client.startTLS()
    await client.bind(settings.bindDn, settings.password)
    return client
  } catch (error) {
    await client.unbind().catch(() => undefined)
    throw error
  }
}

export async function withClient<T>(settings: LdapSettings, run: (client: Client) => Promise<T>): Promise<T> {
  const client = await connect(settings)
  try {
    return await run(client)
  } finally {
    await client.unbind().catch(() => undefined)
  }
}

/** RFC 3062 « Password Modify » : le serveur applique sa politique de hachage. */
export async function setPassword(client: Client, dn: string, password: string): Promise<void> {
  if (!password) throw new Error('Mot de passe vide')
  const tlv = (tag: number, value: Buffer) => {
    const n = value.length
    const length = n < 128 ? [n] : n < 256 ? [0x81, n] : [0x82, n >> 8, n & 0xff]
    if (n > 0xffff) throw new Error('Valeur trop longue')
    return Buffer.concat([Buffer.from([tag, ...length]), value])
  }
  const request = tlv(0x30, Buffer.concat([tlv(0x80, Buffer.from(dn)), tlv(0x82, Buffer.from(password))]))
  await client.exop('1.3.6.1.4.1.4203.1.11.1', request)
}
