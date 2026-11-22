import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

const ah = fileURLToPath(new URL('../astra-harness/', import.meta.url))

// Development-stage resolution: nothing is published, so both the sources and
// the tests resolve the distribution packages from the AH workspace. Direct
// imports are mapped to sources (runtime-capable); the rest falls back to the
// workspace node_modules links.
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@deepseek-ai\/dsh-compaction$/, replacement: ah + 'packages/compaction/compaction/src/index.ts' },
      { find: /^@deepseek-ai\/dsh-compaction\/types$/, replacement: ah + 'packages/compaction/compaction/src/types.ts' },
      { find: /^@deepseek-ai\/dsh-llm$/, replacement: ah + 'packages/llm/llm/src/index.ts' },
      { find: /^@deepseek-ai\/dsh-llm\/message$/, replacement: ah + 'packages/llm/llm/src/message.ts' },
      { find: /^@deepseek-ai\/dsh-llm\/types$/, replacement: ah + 'packages/llm/llm/src/types.ts' },
      { find: /^@deepseek-ai\/dsh-agent$/, replacement: ah + 'packages/core/agent/src/index.ts' },
      { find: /^@deepseek-ai\/dsh-commands\/brand$/, replacement: ah + 'packages/interaction/commands/src/brand.ts' },
      { find: /^@deepseek-ai\/dsh-commands$/, replacement: ah + 'packages/interaction/commands/src/index.ts' },
      { find: /^@deepseek-ai\/dsh-token-meter$/, replacement: ah + 'packages/llm/token-meter/src/index.ts' },
      { find: /^@deepseek-ai\/dsh-tools$/, replacement: ah + 'packages/core/tools/src/index.ts' },
      { find: /^@deepseek-ai\/dsh-util-values$/, replacement: ah + 'packages/util/values/src/index.ts' },
      { find: /^@deepseek-ai\/schemastery$/, replacement: ah + 'vendor/schemastery/src/index.ts' },
      { find: /^@deepseek-ai\/cordis$/, replacement: ah + 'vendor/cordis/src/index.ts' },
      { find: /^@deepseek-ai\/cosmokit$/, replacement: ah + 'vendor/cosmokit/src/index.ts' },
      { find: /^astra-dsh-session$/, replacement: ah + 'packages/core/session/src/index.ts' },
    ],
  },
  test: {
    include: ['test/**/*.spec.ts'],
    environment: 'node',
    testTimeout: 20_000,
  },
})
