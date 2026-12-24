// Déclare explicitement `requires` (capacités d'hôte) dans chaque connecteur, à partir de l'analyse statique. Exécuter depuis la racine du dépôt.
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const RULES=[['kv',/context\.store\b|\.store\.(get|put|delete)\(|ctx\.store\b/],['files',/context\.files\b|ctx\.files\b|files\.(write|upload)\(/],['public-url',/server\.publicUrl|\bwebhookUrl\b/],['identity:oidc',/mintOidcToken/],['legacy:host-api',/server\.(apiUrl|token)\b/]]
function srcs(d,o=[]){for(const e of readdirSync(d,{withFileTypes:true})){if(['node_modules','dist','test','__tests__','i18n'].includes(e.name))continue;const p=join(d,e.name);e.isDirectory()?srcs(p,o):/\.ts$/.test(e.name)&&!/\.(test|spec)\.ts$/.test(e.name)&&o.push(p)}return o}
let withReq=0,legacy=[],written=0,skipped=[]
for(const g of ['core','community','custom']){const gd=`connectors/${g}`;if(!existsSync(gd))continue
 for(const n of readdirSync(gd)){const d=join(gd,n);if(!existsSync(join(d,'src/index.ts')))continue
  const text=srcs(join(d,'src')).map(f=>readFileSync(f,'utf8')).join('\n')
  const req=RULES.filter(([,re])=>re.test(text)).map(([c])=>c)
  if(req.includes('legacy:host-api'))legacy.push(n)
  if(!req.length)continue;withReq++
  const f=join(d,'src/index.ts');let s=readFileSync(f,'utf8')
  if(/\brequires:/.test(s)){continue}
  const m=s.match(/createConnector\(\{\n/)
  if(!m){skipped.push(n);continue}
  s=s.replace(m[0],m[0]+`  requires: [${req.map(c=>`'${c}'`).join(', ')}],\n`)
  writeFileSync(f,s);written++}}
console.log({withReq,written,legacy,skipped})
