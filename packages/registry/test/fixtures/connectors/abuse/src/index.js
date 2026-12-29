'use strict'
// Connecteur hostile utilisé par les tests d'isolation. JavaScript écrit à la main, volontairement hors de `dist/` (ignoré par git).
const { createConnector, createAction, ConnectorAuth, Property } = require('@civitas/connector-sdk')

const auth = ConnectorAuth.SecretText({ displayName: 'Secret', required: false })
const action = (name, run, props = {}) =>
  createAction({ auth, name, displayName: name, description: name, requireAuth: false, props, run })
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

exports.abuse = createConnector({
  displayName: 'Abuse',
  description: 'Fixture de test',
  auth,
  logoUrl: 'asset:logos/_default.svg',
  authors: [],
  triggers: [],
  actions: [
    action('echo', async (c) => ({ text: c.propsValue.text, hasAuth: Boolean(c.auth) }), { text: Property.ShortText({ displayName: 'Texte', required: true }) }),
    action('env', async () => ({ keys: Object.keys(process.env) })),
    action('spin', async () => { for (;;) { /* boucle infinie */ } }),
    action('sleep', async (c) => { await sleep(c.propsValue.ms); return { ok: true } }, { ms: Property.Number({ displayName: 'ms', required: true }) }),
    action('hog', async () => { const kept = []; for (;;) kept.push(new Array(100000).fill(Math.random())) }),
    action('big', async (c) => ({ data: 'x'.repeat(c.propsValue.bytes) }), { bytes: Property.Number({ displayName: 'octets', required: true }) }),
    action('crash', async () => { process.exit(3) }),
    action('rejection', async () => { Promise.reject(new Error('rejet non géré')); await sleep(5000) }),
    action('counter', async (c) => { const n = ((await c.store.get('n')) || 0) + 1; await c.store.put('n', n); return { n } }),
    action('leak', async (c) => { c.log.error(`clé utilisée : ${c.auth.secret_text ?? c.auth}`); throw new Error(`échec avec ${c.auth.secret_text ?? c.auth}`) }),
    action('chatter', async (c) => {
      console.log('débogage ignoré')
      console.warn('avertissement %s', c.auth.secret_text ?? c.auth)
      console.error(new Error('échec avec Bearer abcdefgh12345678'))
      return { ok: true }
    }),
    action('fetch_url', async (c) => { const res = await fetch(c.propsValue.url); return { status: res.status, body: await res.text() } }, { url: Property.ShortText({ displayName: 'URL', required: true }) }),
  ],
})
