/**
 * The backend extension point.
 *
 * A backend turns one selected range of the live surface into its replacement.
 * The built-in lossy summariser is just the default implementation of this
 * shape: nothing in the mechanics below is specific to it.
 */

import type { ToolDefinition } from '@deepseek-ai/dsh-tools'
import type { Agent } from '@deepseek-ai/dsh-agent'
import type { SummarizationInput, SummaryResult } from './summarizer.ts'

/** What the engine can hand a backend besides the range itself. */
export interface BackendContext {
  readonly agent?: Agent
  readonly signal?: AbortSignal
}

/** What a backend promises about the replacement it produces. */
export interface BackendCapabilities {
  /** The original content survives verbatim somewhere the model can reach. */
  readonly lossless: boolean
  /** A human can audit the replacement without asking a model. */
  readonly auditable: boolean
  /** Producing or reading the replacement depends on a model. */
  readonly modelDependent: boolean
}

/** One compaction strategy. */
export interface CompactionBackend {
  /** Stable identifier used in config, decision records and logs. */
  readonly id: string
  readonly capabilities: BackendCapabilities
  /** Produce the replacement for one selected range. */
  summarize(input: SummarizationInput, context?: BackendContext): Promise<SummaryResult>
  /** Optional extra model-facing tools (the standard tool shape). */
  readonly tools?: readonly ToolDefinition[]
  /**
   * Extra facts a decision record must carry for this backend: a prompt
   * version, a digest, a model id. Empty for a backend whose decoding needs
   * nothing beyond its id.
   */
  readonly provenance?: Readonly<Record<string, string>>
}

/** Raised when a configuration asks for something the registry cannot honour. */
export class BackendConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BackendConfigError'
  }
}

/**
 * Backends by id. Registration is additive; selection is by id and validated
 * against the declared capabilities so an unauditable strategy cannot become
 * the default by accident.
 */
export class BackendRegistry {
  readonly #backends = new Map<string, CompactionBackend>()

  register(backend: CompactionBackend): void {
    if (backend.id.length === 0) throw new BackendConfigError('backend id must not be empty')
    if (this.#backends.has(backend.id)) {
      throw new BackendConfigError(`backend ${backend.id} is already registered`)
    }
    this.#backends.set(backend.id, backend)
  }

  get(id: string): CompactionBackend | undefined {
    return this.#backends.get(id)
  }

  list(): CompactionBackend[] {
    return [...this.#backends.values()]
  }

  /**
   * Resolve the configured backend.
   *
   * `explicit` is true when the profile named an id. An unauditable backend is
   * only ever returned when it was named: as a default it would make the
   * replacement impossible to review.
   */
  select(id: string | undefined, explicit: boolean): CompactionBackend {
    const chosen = id === undefined ? this.#backends.get('lossy') : this.#backends.get(id)
    if (chosen === undefined) {
      throw new BackendConfigError(
        id === undefined
          ? 'no lossy backend is registered; the default cannot be resolved'
          : `backend ${id} is not registered`,
      )
    }
    if (!chosen.capabilities.auditable && !explicit) {
      throw new BackendConfigError(
        `backend ${chosen.id} is not auditable and cannot be the default; name it explicitly to use it`,
      )
    }
    return chosen
  }
}

/**
 * The provenance suffix of one decision record: who produced the summary, what
 * it promised, and whatever notation facts a later reader needs. Kept pure so
 * the record format is testable without a live engine.
 */
export function formatProvenance(entry: {
  id: string
  capabilities: BackendCapabilities
  provenance?: Readonly<Record<string, string>>
}): string {
  return [
    `backend=${entry.id}`,
    `auditable=${String(entry.capabilities.auditable)}`,
    `lossless=${String(entry.capabilities.lossless)}`,
    ...Object.entries(entry.provenance ?? {}).map(([key, value]) => `${key}=${value}`),
  ].join(' ')
}
