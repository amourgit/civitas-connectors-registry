// Module SpacetimeDB de test : une table publique, une table privée, des reducers.
import { schema, t, table, SenderError } from 'spacetimedb/server'

const person = table({ name: 'person', public: true }, { name: t.string().primaryKey(), age: t.u32() })
const vault = table({ name: 'vault' }, { key: t.string().primaryKey(), value: t.string() })

const spacetimedb = schema({ person, vault })
export default spacetimedb

export const add_person = spacetimedb.reducer({ name: t.string(), age: t.u32() }, (ctx, { name, age }) => {
  if (name === '') throw new SenderError('nom obligatoire')
  ctx.db.person.insert({ name, age })
})
