// Attend les services puis crée le bucket de démonstration (l'exploitant le ferait en production).
import { createRequire } from 'node:module'

const wait = async (url) => {
  for (let i = 0; i < 180; i++) {
    if ((await fetch(url).catch(() => null))?.ok) return
    await new Promise((r) => setTimeout(r, 1000))
  }
  throw new Error(`service indisponible : ${url}`)
}

await wait(`${process.env.KEYCLOAK_URL}/realms/civitas-test/.well-known/openid-configuration`)
await wait(`${process.env.BAO_ADDR}/v1/sys/health`)
await wait(`${process.env.REGISTRY_URL}/healthz`)
const { createPort } = createRequire(import.meta.url)('@civitas/adapter-files-s3')
await createPort({ bucket: 'civitas-demo', endpoint: process.env.S3_URL ?? 'http://s3:5000', credentials: { accessKeyId: 'demo', secretAccessKey: 'demo' } }).ensureBucket()
console.log('services prêts')
