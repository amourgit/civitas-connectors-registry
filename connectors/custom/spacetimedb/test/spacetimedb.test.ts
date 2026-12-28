import { createMockActionContext } from '@civitas/connector-sdk'
import { actions } from '../src/lib/actions'

const url = process.env['SPACETIMEDB_URL']

const run = (name: string, propsValue: Record<string, unknown>, props: Record<string, unknown>) => {
  const action = actions.find((a) => a.name === name)!
  return action.run(createMockActionContext({ auth: { type: 'CUSTOM_AUTH', props }, propsValue: propsValue as never }) as never) as Promise<any>
}

describe('garde-fous (sans serveur)', () => {
  const props = { baseUrl: 'http://127.0.0.1:1', database: 'base', token: 't', allowedReducers: 'add_person' }

  it('refuse les écritures SQL, les reducers non listés et les chemins piégés avant tout appel', async () => {
    for (const query of ['DELETE FROM person', 'SELECT * FROM person; DELETE FROM person']) {
      await expect(run('sql_query', { query }, props)).rejects.toThrow('SELECT')
    }
    await expect(run('call_reducer', { reducer: 'autre' }, props)).rejects.toThrow('non autorisé')
    await expect(run('call_reducer', { reducer: '../sql' }, props)).rejects.toThrow('invalide')
    await expect(run('get_schema', {}, { ...props, database: '../x' })).rejects.toThrow('invalide')
    await expect(run('get_schema', {}, { ...props, token: '' })).rejects.toThrow('requis')
  })
})

describe.skipIf(!url)('SpacetimeDB (serveur réel)', () => {
  let props: Record<string, unknown> = {}
  const name = `agent-${Date.now()}`

  beforeAll(async () => {
    const { token } = (await (await fetch(`${url}/v1/identity`, { method: 'POST' })).json()) as { token: string }
    props = { baseUrl: url, database: 'civitas-test', token }
  })

  it('écrit par un reducer puis relit en SQL', async () => {
    await run('call_reducer', { reducer: 'add_person', args: [name, 42] }, props)
    const { rows } = await run('sql_query', { query: `SELECT * FROM person WHERE name = '${name}';` }, props)
    expect(rows).toEqual([{ name, age: 42 }])
  })

  it('remonte l’erreur du reducer', async () => {
    await expect(run('call_reducer', { reducer: 'add_person', args: ['', 1] }, props)).rejects.toThrow('nom obligatoire')
  })

  it('décrit le schéma et ne lit pas une table privée sans en être propriétaire', async () => {
    expect((await run('get_schema', {}, props)).tables.map((t: { name: string }) => t.name)).toContain('person')
    await expect(run('sql_query', { query: 'SELECT * FROM vault' }, props)).rejects.toThrow('SpacetimeDB 400')
  })
})
