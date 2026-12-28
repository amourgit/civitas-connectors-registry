import { createAction, Property } from '@civitas/connector-sdk'
import { spacetimeAuth } from './auth'
import { request } from './client'

const MAX_ROWS = 1000

type Statement = { schema: { elements: Array<{ name?: { some?: string } }> }; rows: unknown[][] }

const callReducer = createAction({
  auth: spacetimeAuth,
  name: 'call_reducer',
  displayName: 'Appeler un reducer',
  description: 'Exécute un reducer (transaction). Les arguments sont donnés dans l\'ordre des paramètres.',
  props: {
    reducer: Property.ShortText({ displayName: 'Reducer', required: true }),
    args: Property.Json({ displayName: 'Arguments (tableau JSON)', required: false, defaultValue: [] as never }),
  },
  async run({ auth, propsValue: p }) {
    const reducer = p.reducer.trim()
    if (!/^[A-Za-z_][A-Za-z0-9_]{0,127}$/.test(reducer)) throw new Error('Nom de reducer invalide')
    const allowed = (auth.props.allowedReducers ?? '').split(',').map((s) => s.trim()).filter(Boolean)
    if (allowed.length > 0 && !allowed.includes(reducer)) throw new Error(`Reducer non autorisé : « ${reducer} »`)
    const args: unknown = p.args ?? []
    if (!Array.isArray(args)) throw new Error('Les arguments doivent former un tableau JSON')
    const result = await request(auth.props, `call/${reducer}`, { method: 'POST', body: JSON.stringify(args), contentType: 'application/json' })
    return { reducer, result: result || null }
  },
})

const sqlQuery = createAction({
  auth: spacetimeAuth,
  name: 'sql_query',
  displayName: 'Requête SQL (lecture)',
  description: `Une seule instruction SELECT, ${MAX_ROWS} lignes au plus. Les entiers au-delà de 2^53 perdent en précision.`,
  props: { query: Property.LongText({ displayName: 'SELECT …', required: true }) },
  async run({ auth, propsValue }) {
    const query = propsValue.query.trim().replace(/;\s*$/, '')
    // Lecture seule : les écritures passent par les reducers, qui portent les règles métier.
    if (!/^select\b/i.test(query) || query.includes(';')) throw new Error('Seule une instruction SELECT est acceptée')
    const [statement] = JSON.parse(await request(auth.props, 'sql', { method: 'POST', body: query })) as Statement[]
    const names = statement?.schema.elements.map((e, i) => e.name?.some ?? `colonne_${i}`) ?? []
    const rows = statement?.rows ?? []
    return {
      rows: rows.slice(0, MAX_ROWS).map((row) => Object.fromEntries(names.map((n, i) => [n, row[i]]))),
      truncated: rows.length > MAX_ROWS,
    }
  },
})

const getSchema = createAction({
  auth: spacetimeAuth,
  name: 'get_schema',
  displayName: 'Décrire la base',
  description: 'Schéma du module : types, tables, reducers.',
  props: {},
  async run({ auth }) {
    return JSON.parse(await request(auth.props, 'schema?version=9'))
  },
})

export const actions = [callReducer, sqlQuery, getSchema]
