import path from 'path'
import { defineConfig } from 'vitest/config'

const repoRoot = path.resolve(__dirname, '../../..')

export default defineConfig({
  root: __dirname,
  test: {
    globals: true,
    environment: 'node',
    include: ['test/**/*.test.ts'],
    setupFiles: ['test/setup.ts'],
  },
  resolve: {
    alias: {
      '@civitas/connector-sdk': path.resolve(repoRoot, 'packages/sdk/src/index.ts'),
      '@civitas/connector-common': path.resolve(repoRoot, 'packages/common/src/index.ts'),
      '@civitas/connector-types': path.resolve(repoRoot, 'packages/types/src/index.ts'),
      '@civitas/connector-utils': path.resolve(repoRoot, 'packages/utils/src/index.ts'),
    },
  },
})
