import { describe, expect, it } from 'vitest'
import BasicCompactionEngine from '../src/index.ts'
import { buildRetrievalTool } from '../src/tool.ts'

// Unit surface: the plugin exports, its host-service contract, and the
// retrieval tool shape. Full loader/agent integration belongs to the
// distribution's compat baseline.

describe('astra-dsh-compaction exports', () => {
  it('exports the engine class as default', () => {
    expect(typeof BasicCompactionEngine).toBe('function')
    expect(BasicCompactionEngine.name).toBe('BasicCompactionEngine')
  })

  it('declares the host services it injects', () => {
    expect(BasicCompactionEngine.inject).toEqual(
      expect.arrayContaining(['llm', 'tokenMeter', 'sessions', 'tools']),
    )
  })

  it('carries the plugin config schema', () => {
    expect((BasicCompactionEngine as { Config?: unknown }).Config).toBeDefined()
  })
})

describe('compaction_recall tool', () => {
  it('defines the standard tool surface', () => {
    const tool = buildRetrievalTool() as unknown as {
      name: string
      description: string
      parameters: Record<string, unknown>
      execute: unknown
    }
    expect(tool.name).toBe('compaction_recall')
    expect(tool.description).toContain('compacted')
    expect(Object.keys(tool.parameters)).toEqual(expect.arrayContaining(['properties']))
    expect(typeof tool.execute).toBe('function')
  })

  it('reports a missing session instead of throwing', async () => {
    const tool = buildRetrievalTool() as unknown as {
      execute: (args: Record<string, unknown>, exec: unknown) => Promise<string>
    }
    await expect(tool.execute({ mode: 'list' }, {})).resolves.toBe('no session in this context')
  })
})
