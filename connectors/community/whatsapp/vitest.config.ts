import path from 'path';
import { defineConfig } from 'vitest/config';

const repoRoot = path.resolve(__dirname, '../../..');

export default defineConfig({
	test: {
		globals: true,
		environment: 'node',
	},
	resolve: {
		alias: {
			'@civitas/connector-sdk': path.resolve(repoRoot, 'packages/sdk/src/index.ts'),
			'@civitas/connector-common': path.resolve(repoRoot, 'packages/common/src/index.ts'),
		},
	},
});
