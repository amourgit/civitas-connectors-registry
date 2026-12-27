/** Découpe un DN sur les virgules non échappées et normalise chaque composant. */
function components(dn: string): string[] {
  const parts: string[] = []
  let current = ''
  for (let i = 0; i < dn.length; i++) {
    const char = dn[i] as string
    if (char === '\\') {
      // `\\,` et `\\2C` désignent le même caractère : forme canonique hexadécimale.
      const pair = dn.slice(i + 1, i + 3)
      const hex = /^[0-9a-fA-F]{2}$/.test(pair)
      current += char + (hex ? pair : (dn.charCodeAt(i + 1) || 0).toString(16).padStart(2, '0'))
      i += hex ? 2 : 1
    }
    else if (char === ',') {
      parts.push(current)
      current = ''
    } else if (char === '"') throw new Error('DN avec guillemets non pris en charge')
    else current += char
  }
  parts.push(current)
  return parts.map((p) => p.replace(/^\s+|\s*=\s*|\s+$/g, (m) => (m.includes('=') ? '=' : '')).toLowerCase())
}

/** Renvoie `dn` s'il est la base ou un descendant ; sinon refuse. */
export function within(dn: string, baseDn: string): string {
  const child = components(dn)
  const base = components(baseDn)
  const offset = child.length - base.length
  if (offset < 0 || child.some((c) => !c.includes('=')) || base.some((c, i) => child[offset + i] !== c)) {
    throw new Error(`DN hors de la base autorisée : « ${dn} »`)
  }
  return dn
}
