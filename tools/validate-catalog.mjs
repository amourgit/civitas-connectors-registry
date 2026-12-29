#!/usr/bin/env node
// Valide catalog/ contre docs/spec/connector.schema.json, plus les cohérences qu'un schéma ne sait pas exprimer.
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import Ajv2020 from 'ajv/dist/2020.js'

const root = resolve(import.meta.dirname, '..')
const read = (...p) => JSON.parse(readFileSync(join(root, ...p), 'utf8'))
const validate = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true }).compile(read('docs', 'spec', 'connector.schema.json'))

const errors = []
const files = readdirSync(join(root, 'catalog', 'connectors')).filter((f) => f.endsWith('.json'))
const index = new Map(read('catalog', 'index.json').items.map((i) => [i.name, i]))
const names = new Set()

for (const file of files) {
  const sheet = read('catalog', 'connectors', file)
  const fail = (message) => errors.push(`${file} : ${message}`)
  if (!validate(sheet)) for (const e of validate.errors.slice(0, 5)) fail(`${e.instancePath || '/'} ${e.message}`)
  if (`${sheet.name}.json` !== file) fail(`le nom « ${sheet.name} » ne correspond pas au fichier`)
  names.add(sheet.name)
  if (!sheet.versions?.includes(sheet.version)) fail('`version` absente de `versions`')
  for (const kind of ['actions', 'triggers']) {
    const seen = new Set()
    for (const op of sheet[kind] ?? []) {
      if (seen.has(op.name)) fail(`${kind} : nom en double « ${op.name} »`)
      seen.add(op.name)
    }
  }
  const entry = index.get(sheet.name)
  if (!entry) fail('absent de index.json')
  else if (entry.actions !== sheet.actions?.length || entry.triggers !== sheet.triggers?.length || entry.version !== sheet.version) fail('index.json périmé')
}
for (const name of index.keys()) if (!names.has(name)) errors.push(`index.json : « ${name} » sans fiche`)

// Chaque dossier de connecteur doit avoir sa fiche (catalogue oublié après un ajout).
for (const group of ['core', 'community', 'custom']) {
  for (const d of readdirSync(join(root, 'connectors', group), { withFileTypes: true })) {
    if (d.isDirectory() && !names.has(d.name)) errors.push(`connectors/${group}/${d.name} : pas de fiche au catalogue`)
  }
}

if (errors.length) {
  console.error(errors.slice(0, 40).join('\n'))
  console.error(`${errors.length} erreur(s)`)
  process.exit(1)
}
console.log(`catalogue valide : ${files.length} fiches`)
