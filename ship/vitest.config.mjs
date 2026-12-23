import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
const root = process.env.BBV_SRC
export default defineConfig({ root, cacheDir: join(dirname(fileURLToPath(import.meta.url)), 'vcache'),
  resolve: { alias: [{ find: /^@orca\/process-host$/, replacement: join(root, 'src/packages/process-host/src/run-process.ts') }, { find: /^@orca\/process-host\/(.*)$/, replacement: join(root, 'src/packages/process-host/src/$1') }] },
  test: { include: ['src/**/*.test.ts'], maxWorkers: 2, testTimeout: 60000, hookTimeout: 60000 } })
