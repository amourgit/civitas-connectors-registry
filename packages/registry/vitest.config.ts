import path from 'path'
import { defineConfig } from 'vitest/config'

const repoRoot = path.resolve(__dirname, '../..')

export default defineConfig({
  test: { globals: true, environment: 'node', testTimeout: 30000, globalSetup: ['./test/global-setup.ts'] },
  resolve: {
    alias: {
      '@civitas/connector-sdk': path.resolve(repoRoot, 'packages/sdk/src/index.ts'),
      '@civitas/connector-common': path.resolve(repoRoot, 'packages/common/src/index.ts'),
      '@civitas/connector-types': path.resolve(repoRoot, 'packages/types/src/index.ts'),
      '@civitas/connector-utils': path.resolve(repoRoot, 'packages/utils/src/index.ts'),
      '@civitas/connector-text-helper': path.resolve(repoRoot, 'connectors/core/text-helper/src/index.ts'),
      '@civitas/connector-math-helper': path.resolve(repoRoot, 'connectors/core/math-helper/src/index.ts'),
    },
  },
})
