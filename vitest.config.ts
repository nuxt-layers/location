import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'geography', include: ['tests/geography/**/*.test.ts'], environment: 'node' } },
      { test: { name: 'contract', include: ['tests/contract/**/*.test.ts'], environment: 'node' } },
      { test: { name: 'integration', include: ['tests/integration/**/*.test.ts'], environment: 'node', fileParallelism: false } },
      { test: { name: 'runtime', include: ['tests/runtime/**/*.test.ts'], environment: 'node' } },
      { test: { name: 'providers', include: ['tests/providers/operational.test.ts'], environment: 'node', fileParallelism: false } },
      { test: { name: 'recovery', include: ['tests/providers/recovery.test.ts'], environment: 'node', fileParallelism: false } },
      { test: { name: 'consumer', include: ['tests/consumer/**/*.test.ts'], environment: 'node', fileParallelism: false } },
      { test: { name: 'performance', include: ['tests/performance/**/*.test.ts'], environment: 'node', fileParallelism: false, testTimeout: 3600000 } },
    ],
    coverage: {
      provider: 'v8',
      include: ['shared/**/*.ts', 'server/**/*.ts', 'app/**/*.{ts,vue}'],
      thresholds: { statements: 90, lines: 90, functions: 90, branches: 85,
        'shared/**': { statements: 90, lines: 90, functions: 90, branches: 85 },
        'server/**': { statements: 90, lines: 90, functions: 90, branches: 85 },
        'app/**': { statements: 90, lines: 90, functions: 90, branches: 85 },
      },
      exclude: ['**/*.d.ts', '**/generated/**'],
      reporter: ['text', 'json-summary', 'lcov'],
    },
    testTimeout: 15000,
  },
})
