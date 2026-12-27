import { randomUUID } from 'node:crypto'
import { CreateBucketCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { FilesPort } from '@civitas/connector-sdk'
import { z } from 'zod'

const Options = z.strictObject({
  bucket: z.string().min(3),
  region: z.string().default('us-east-1'),
  /** Stockage compatible S3 (MinIO…). Absent : AWS. */
  endpoint: z.string().regex(/^https?:\/\//).optional(),
  forcePathStyle: z.boolean().optional(),
  /** Absent : chaîne d'identification AWS standard (rôle, variables d'environnement). */
  credentials: z.strictObject({ accessKeyId: z.string().min(1), secretAccessKey: z.string().min(1) }).optional(),
  prefix: z.string().default('connectors/'),
  /** Durée de validité de l'URL renvoyée (7 jours au plus, limite SigV4). */
  urlExpiresSeconds: z.number().int().min(1).max(604800).default(3600),
  maxBytes: z.number().int().positive().default(50 * 1024 * 1024),
})

async function collect(data: Uint8Array | AsyncIterable<Uint8Array>, maxBytes: number): Promise<Uint8Array> {
  const tooLarge = () => new Error(`Fichier trop volumineux (plus de ${maxBytes} octets)`)
  if (data instanceof Uint8Array) {
    if (data.byteLength > maxBytes) throw tooLarge()
    return data
  }
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of data) {
    size += chunk.byteLength
    if (size > maxBytes) throw tooLarge()
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

export function createPort(raw: unknown): FilesPort & { ensureBucket(): Promise<void> } {
  const options = Options.parse(raw)
  const client = new S3Client({
    region: options.region,
    endpoint: options.endpoint,
    forcePathStyle: options.forcePathStyle ?? options.endpoint !== undefined,
    credentials: options.credentials,
    // Plusieurs stockages compatibles refusent les sommes de contrôle ajoutées par défaut.
    requestChecksumCalculation: 'WHEN_REQUIRED',
  })
  return {
    async write({ name, data, contentType }) {
      const safe = name.replace(/[^A-Za-z0-9._-]/g, '_').slice(-120) || 'fichier'
      const id = randomUUID()
      const Key = `${options.prefix}${id}/${safe}`
      await client.send(new PutObjectCommand({
        Bucket: options.bucket, Key, Body: await collect(data, options.maxBytes),
        ContentType: contentType ?? 'application/octet-stream',
        // Le type vient du connecteur : le téléchargement forcé évite l'exécution dans le navigateur.
        ContentDisposition: 'attachment',
      }))
      const url = await getSignedUrl(client, new GetObjectCommand({ Bucket: options.bucket, Key }), { expiresIn: options.urlExpiresSeconds })
      return { id, url }
    },
    /** Développement et tests : en production le bucket est créé par l'exploitant. */
    async ensureBucket() {
      await client.send(new CreateBucketCommand({ Bucket: options.bucket })).catch((error: { name?: string }) => {
        if (error.name !== 'BucketAlreadyOwnedByYou') throw error
      })
    },
  }
}
