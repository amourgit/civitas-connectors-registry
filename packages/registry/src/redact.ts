/** Collecte les valeurs textuelles sensibles d'une valeur d'authentification (feuilles de plus de 5 caractères). */
export function collectSecrets(value: unknown, out: Set<string> = new Set()): Set<string> {
  if (typeof value === 'string') {
    if (value.length > 5) out.add(value)
  } else if (Array.isArray(value)) {
    value.forEach((v) => collectSecrets(v, out))
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((v) => collectSecrets(v, out))
  }
  return out
}

/** Masque toute occurrence d'un secret (et de sa forme encodée URL) dans un texte. */
export function redact(text: string, secrets: Iterable<string>): string {
  let result = text
  for (const secret of [...secrets].sort((a, b) => b.length - a.length)) {
    result = result.split(secret).join('[REDACTED]')
    const encoded = encodeURIComponent(secret)
    if (encoded !== secret) result = result.split(encoded).join('[REDACTED]')
  }
  return result
}
