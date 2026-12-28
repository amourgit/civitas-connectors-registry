import path from 'path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { globals: true, environment: 'node' },
  resolve: { alias: { '@civitas/connector-sdk': path.resolve(import.meta.dirname, '../../packages/sdk/src/index.ts') } },
})
