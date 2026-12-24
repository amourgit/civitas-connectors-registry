import { execSync } from 'node:child_process'
import { join } from 'node:path'

/** Les tests d'isolation lancent le vrai worker : on compile le paquet une fois avant la suite. */
export default function setup() {
  const root = join(__dirname, '..')
  execSync('../../node_modules/.bin/tsc -p tsconfig.lib.json', { cwd: root, stdio: 'inherit' })
}
