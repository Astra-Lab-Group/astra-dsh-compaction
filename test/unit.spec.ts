import { describe, expect, it } from 'vitest'
import BasicCompactionEngine from '../src/index.ts'

// Unit surface: the plugin exports and its host-service contract.
// Full loader/agent integration belongs to the distribution's compat baseline.

describe('astra-dsh-compaction exports', () => {
  it('exports the engine class as default', () => {
    expect(typeof BasicCompactionEngine).toBe('function')
    expect(BasicCompactionEngine.name).toBe('BasicCompactionEngine')
  })

  it('declares the host services it injects', () => {
    expect(BasicCompactionEngine.inject).toEqual(
      expect.arrayContaining(['llm', 'tokenMeter', 'sessions']),
    )
  })

  it('carries the plugin config schema', () => {
    expect((BasicCompactionEngine as { Config?: unknown }).Config).toBeDefined()
  })
})
