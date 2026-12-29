import { createMockActionContext } from '@civitas/connector-sdk'
import { qdrant } from '../src'

// Serveur réel : QDRANT_URL=http://127.0.0.1:6333
const url = process.env['QDRANT_URL']
const auth = { type: 'CUSTOM_AUTH', props: { serverAddress: url ?? '', key: 'cle-de-test' } }
const file = (vectors: number[][] | number[]) => ({ data: Buffer.from(JSON.stringify(vectors)) })

const run = (name: string, propsValue: Record<string, unknown>) =>
  qdrant.getAction(name)!.run(createMockActionContext({ auth, propsValue: propsValue as never }) as never) as Promise<any>

describe.skipIf(!url)('qdrant (serveur réel)', () => {
  const collectionName = `test_${Date.now()}`

  it('crée la collection, ajoute, liste et relit des points', async () => {
    await run('add_points_to_collection', { collectionName, embeddings: file([[1, 0], [0, 1], [-1, 0]]), embeddingsIds: ['1', '2', '3'], distance: 'Cosine', storage: 'Memory' })
    expect(JSON.stringify(await run('collection_list', {}))).toContain(collectionName)
    const points = await run('get_points', { collectionName, getPointsBy: 'Ids', infosToGetPoint: { ids: '[2]' } })
    expect(points.map((p: { id: number }) => p.id)).toEqual([2])
  })

  it('cherche le plus proche et éloigne le résultat du vecteur négatif', async () => {
    const near = await run('search_points', { collectionName, vector: file([1, 0]), limitResult: 1 })
    expect(near[0].id).toBe(1)
    // 2·[1,0] − [2,-2] = [0,2] : le point 2 passe devant.
    const pushed = await run('search_points', { collectionName, vector: file([1, 0]), negativeVector: file([2, -2]), limitResult: 1 })
    expect(pushed[0].id).toBe(2)
  })

  it('filtre par identifiant numérique saisi en texte', async () => {
    const { points } = await run('get_points', { collectionName, getPointsBy: 'Filtering', infosToGetPoint: { must: { id: ['3'] } } })
    expect(points.map((p: { id: number }) => p.id)).toEqual([3])
  })

  it('supprime des points puis la collection', async () => {
    await run('delete_points', { collectionName, getPointsBy: 'Ids', infosToGetPoint: { ids: '[1]' } })
    expect(await run('get_points', { collectionName, getPointsBy: 'Ids', infosToGetPoint: { ids: '[1]' } })).toEqual([])
    await run('delete_collection', { collectionName })
    expect(JSON.stringify(await run('collection_list', {}))).not.toContain(collectionName)
  })
})
