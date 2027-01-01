import { defineTool } from '@deepseek-ai/dsh-tools'
import type { Session, SessionSeq } from '@astra-lab-group/astra-dsh-session'

/**
 * The default retrieval tool: what compaction shadowed, and the original
 * content of a shadowed range. Thin adapter over the session store — this
 * module never implements a search engine.
 */
export function buildRetrievalTool() {
  return defineTool({
    name: 'compaction_recall',
    description:
      'Inspect what context compaction removed. mode "list" reports each compacted range with its summary position and replaced ranges; mode "read" returns the original content of one event by sequence number.',
    parameters: {
      mode: { type: 'string', enum: ['list', 'read'], description: 'list compacted ranges or read one event', required: true },
      seq: { type: 'number', description: 'event sequence number for mode "read"' },
      limit: { type: 'number', description: 'maximum entries for mode "list" (default 20)' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args: unknown, value: string) => [{ type: 'text', text: value }],
    },
    execute: async (args: { mode?: string; seq?: number; limit?: number }, exec: unknown) => {
      const session = (exec as { agent?: { session?: Session } }).agent?.session
      if (session === undefined) return 'no session in this context'
      const summaries = session.surface.nodes
        .map(seq => ({ seq, event: session.eventAt(seq) }))
        .filter((entry) => {
          const event = entry.event as { type?: string; surfaceOp?: { op?: string } } | undefined
          return event?.type === 'user/message' && event.surfaceOp?.op === 'replace'
        })
      if (args.mode === 'list') {
        const limit = typeof args.limit === 'number' ? args.limit : 20
        const lines = summaries.slice(-limit).map((entry, index) => {
          const op = (entry.event as { surfaceOp?: { startSeq?: SessionSeq; endSeq?: SessionSeq } }).surfaceOp
          return `${index + 1}. summary at seq ${String(entry.seq)} replaces seqs ${String(op?.startSeq ?? '?')}..${String(op?.endSeq ?? '?')}`
        })
        return lines.length === 0 ? 'nothing has been compacted in this session' : lines.join('\n')
      }
      if (args.mode === 'read') {
        if (typeof args.seq !== 'number') return 'mode "read" needs a seq'
        const event = session.eventAt(args.seq as SessionSeq)
        if (event === undefined) return `no event at seq ${args.seq}`
        const message = session.deriveEventMessage(event)
        const blocks = (message?.content ?? []) as { type?: string; text?: string }[]
        return blocks
          .map(block => (block.type === 'text' && block.text ? block.text : `[${block.type ?? 'block'}]`))
          .join('\n')
      }
      return `unknown mode: ${String(args.mode)}`
    },
  })
}
