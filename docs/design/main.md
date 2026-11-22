# Compaction

English | [中文](compaction.zh.md)

Status: contract. Scope: this distribution's compaction provider, its retrieval tool, and the backend extension point. The upstream `ctx.compaction` seam and its session-event vocabulary stay unchanged.

## What upstream provides

A capability seam: `ctx.compaction` (one implementation per context), the `compaction/*` log-only events, the summary replacement through a `user/message` with `surfaceOp: replace`, the shadowed range and seqs in `CompactionResult`, and sibling backends (`compaction-basic`, `compaction-image-offload`, `compaction-tool-result-pruner`). Its two triggers are token pressure and provider-confirmed context overflow.

## What this distribution adds

`astra-dsh-compaction` — an external plugin that provides `ctx.compaction` (the same composition-level replacement pattern as the ACP adapter). It carries the lossy default, the trigger policies, the retrieval tool, and the backend extension point. The upstream packages stay in tree untouched; the profile mounts this plugin instead of `@deepseek-ai/dsh-compaction-basic`.

### Triggers

| trigger | source | notes |
|---|---|---|
| pressure | the latest durable routed request's token count | proactive; the threshold is configuration |
| context overflow | the provider's own overflow error | reactive; forces a useful reduction below the normal threshold |
| message count (optional) | the current surface's message count | added when a provider caps messages rather than tokens; off by default |

### The lossy default

The default backend reproduces the upstream `compaction-basic` behaviour: select a compactable range, summarize it with the host LLM, replace the range with the summary. It is **closeable**: once an alternative backend is mounted, the default is switched off rather than silently coexisting — the seam has one provider, so switching backends means switching implementations.

### The retrieval tool

The default retrieval tool is registered through `tools.register` and answers two model questions: what was compacted away around a point, and what does the compacted range contain that matches a query. It is a thin adapter over `ctx.sessionQuery`: this module must not implement a search engine. Shadowed seqs come from the compaction events; content comes from the session store. The tool is optional (configuration can disable it).

### The backend extension point

```ts cordis-types
interface CompactionBackend {
  /** Stable identifier shown in decision records and logs. */
  readonly id: string
  /** Declared capabilities, checked at load: a backend that is not auditable
   *  must say so, and a backend that needs the model must say so. */
  readonly capabilities: {
    readonly lossless: boolean
    readonly auditable: boolean
    readonly modelDependent: boolean
  }
  /** Produce the replacement for one selected range. */
  summarize(input: SummarizationInput, context?: BackendContext): Promise<SummaryResult>
  /** Optional additional model-facing tools (standard tools.register shape). */
  readonly tools?: readonly ToolDefinition[]
  /** Facts the decision record must carry: a prompt version, a digest, a model. */
  readonly provenance?: Readonly<Record<string, string>>
}
```

Rules:

1. A backend declares its capabilities; the loader refuses a configuration that requires a capability the backend does not declare.
2. A backend that is not `auditable` must never be the configured default; the loader refuses to boot with it as the only backend unless the profile says so explicitly.
3. A backend's tools are additive and standard-shaped: no backend defines a new retrieval interface.
4. A backend failure falls back to the lossy default only when the default is enabled; otherwise the compaction fails loudly rather than leaving an oversized surface.
5. **One backend is active at a time.** Several may be loaded — a settings surface can then name the active one — but only the active backend produces new summaries. A session that already carries summaries from an earlier backend keeps them.
6. **Every decision record names its producer**: backend id, the capability snapshot, and whatever `provenance` the backend declares (a prompt version, a digest, a model id). The record is what makes a later reading honest about which notation it is looking at.
7. **Expansion is backend-agnostic.** The original events stay in the session log, so any summary can be opened by sequence number through the default retrieval tool even when the backend that wrote it is no longer loaded. Reading a summary *in its own notation* needs that backend; auditing its content never does.

## Non-goals

- No search engine: retrieval reads `ctx.sessionQuery` only.
- No overlap with memory: memory curates its own store; compaction reads the session log.
- No UI, no approval interaction, no persistent rules.
- No changes to the upstream seam's events or surface semantics.

## Dependencies

`@deepseek-ai/dsh-compaction` (types only), `@deepseek-ai/dsh-llm`, `astra-dsh-session`, `@deepseek-ai/dsh-token-meter` (type-only), `@deepseek-ai/cordis`. The plugin is an external package: its own tsconfig, tests, and CI, mounted through `dsh plugin add`.

## Removal condition

Delete this plugin and mount the upstream `compaction-basic` when upstream ships a backend registry with capability declarations and a retrieval tool.
