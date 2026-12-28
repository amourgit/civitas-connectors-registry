import { createMockActionContext } from '@civitas/connector-sdk'
import { MongoClient } from 'mongodb'
import { mongodb } from '../src'

// Serveur réel avec authentification : `tools/dev-mongodb.sh` puis MONGODB_URL=127.0.0.1:27099.
const host = process.env['MONGODB_URL']
const auth = { type: 'CUSTOM_AUTH', props: { host: host ?? '', useAtlasUrl: false, username: 'registry', password: 'p@ss:word/1', authSource: 'admin', database: 'civitas' } }

const run = (name: string, propsValue: Record<string, unknown>) =>
  mongodb.getAction(name)!.run(createMockActionContext({ auth, propsValue: propsValue as never }) as never) as Promise<any>

describe.skipIf(!host)('mongodb (serveur réel)', () => {
  const collection = `agents_${Date.now()}`

  afterAll(async () => {
    const client = new MongoClient(`mongodb://${host}`, { auth: { username: auth.props.username, password: auth.props.password } })
    await client.db('civitas').collection(collection).drop().catch(() => undefined)
    await client.close()
  })

  it('valide les identifiants et refuse un mauvais mot de passe', async () => {
    expect(await (mongodb.auth as any).validate({ auth: auth.props })).toMatchObject({ valid: true })
    expect(await (mongodb.auth as any).validate({ auth: { ...auth.props, password: 'faux' } })).toMatchObject({ valid: false })
  })

  it('insère, lit, met à jour, agrège et supprime', async () => {
    expect(await run('insert_documents', { collection, documents: [{ n: 'a', s: 1 }, { n: 'b', s: 2 }] })).toMatchObject({ insertedCount: 2 })
    expect(JSON.stringify(await run('find_documents', { collection, query: { s: 2 } }))).toContain('"n":"b"')
    await run('update_documents', { collection, filter: { n: 'a' }, update: { $set: { s: 5 } }, upsert: false })
    expect(JSON.stringify(await run('aggregate_documents', { collection, pipeline: [{ $group: { _id: null, total: { $sum: '$s' } } }] }))).toContain('"total":7')
    await run('delete_documents', { collection, filter: {} })
    expect(await run('mongodb_count_documents', { collection, filter: {} })).toEqual({ count: 0 })
  })
})
