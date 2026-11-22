import { describe, expect, it } from 'vitest'
import { BackendConfigError, BackendRegistry, formatProvenance } from '../src/backend.ts'
import type { CompactionBackend } from '../src/backend.ts'

function backend(over: Partial<CompactionBackend> = {}): CompactionBackend {
  return {
    id: 'lossy',
    capabilities: { lossless: false, auditable: true, modelDependent: true },
    summarize: async () => ({ blocks: [], shadowedSeqs: [] }) as never,
    ...over,
  }
}

describe('the backend registry', () => {
  it('rejects an empty or duplicate id instead of overwriting silently', () => {
    const r = new BackendRegistry()
    expect(() => r.register(backend({ id: '' }))).toThrow(BackendConfigError)
    r.register(backend())
    expect(() => r.register(backend())).toThrow(/already registered/)
  })

  it('resolves the lossy backend as the default when no id is configured', () => {
    const r = new BackendRegistry()
    const lossy = backend()
    r.register(lossy)
    expect(r.select(undefined, false)).toBe(lossy)
    expect(r.list()).toEqual([lossy])
    expect(r.get('lossy')).toBe(lossy)
  })

  it('refuses an unauditable backend as the default but allows it when named', () => {
    const r = new BackendRegistry()
    r.register(backend())
    const dense = backend({ id: 'babeltele', capabilities: { lossless: false, auditable: false, modelDependent: true } })
    r.register(dense)
    expect(() => r.select('missing', true)).toThrow(/not registered/)
    expect(() => r.select('babeltele', false)).toThrow(/not auditable/)
    expect(r.select('babeltele', true)).toBe(dense)
  })

  it('refuses to resolve a default when no lossy backend is registered', () => {
    const r = new BackendRegistry()
    r.register(backend({ id: 'other' }))
    expect(() => r.select(undefined, false)).toThrow(/no lossy backend/)
  })
})

describe('the decision record provenance', () => {
  it('names the producer, its promises and any notation facts', () => {
    const line = formatProvenance({
      id: 'babeltele',
      capabilities: { lossless: false, auditable: false, modelDependent: true },
      provenance: { promptVersion: 'babeltele/v1', promptDigest: 'abc123' },
    })
    expect(line).toBe('backend=babeltele auditable=false lossless=false promptVersion=babeltele/v1 promptDigest=abc123')
  })

  it('stays minimal when a backend declares nothing beyond its capabilities', () => {
    const line = formatProvenance({
      id: 'lossy',
      capabilities: { lossless: false, auditable: true, modelDependent: true },
    })
    expect(line).toBe('backend=lossy auditable=true lossless=false')
  })
})
