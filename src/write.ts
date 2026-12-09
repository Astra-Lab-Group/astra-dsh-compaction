/**
 * Writing the data subset of S-expressions.
 *
 * `readAll` is the reader; this module is its inverse. Both sides accept the
 * same node type (`Raw`), so a document that is read and written again is
 * unchanged — that round trip is the contract, not a convenience.
 *
 * A plain `string` is written as a quoted string, never as a symbol. Symbols
 * have to be marked (`sym`, or a `SexpSymbol` from the reader), because
 * guessing between the two is how a writer silently changes what a document
 * means: `(role orchestrator)` and `(role "orchestrator")` are different nodes
 * to every reader in this project.
 *
 * @module @astra-lab-group/astra-dsh-util-sexp
 */

import { isString, isSymbol, type Raw, type SexpString, type SexpSymbol } from './index.ts'

/** A value the writer accepts: a reader node, a plain string, or a nested list. */
export type Writable = Raw | string | readonly Writable[]

/** Marker for a symbol when building a document by hand. */
export function sym(name: string): SexpSymbol {
  return { kind: 'symbol', value: name }
}

/** Marker for an explicitly quoted string when building a document by hand. */
export function str(value: string): SexpString {
  return { kind: 'string', value }
}

/** Characters that force a symbol to be written as a quoted string. */
const SYMBOL_UNSAFE = /[\s(),";]/

/** Escape a string for the quoted form the reader understands. */
function quote(value: string): string {
  let out = '"'
  for (const char of value) {
    if (char === '\\') out += '\\\\'
    else if (char === '"') out += '\\"'
    else if (char === '\n') out += '\\n'
    else if (char === '\t') out += '\\t'
    else out += char
  }
  return `${out}"`
}

/** Whether every child of a list is an atom, so the list can stay on one line. */
function isFlat(node: readonly Writable[]): boolean {
  return node.every(child => !Array.isArray(child))
}

interface WriteOptions {
  /** Current indent level, in units of `indentText`. */
  readonly depth: number
  /** One indent unit. */
  readonly indentText: string
  /** Longest line kept on one line before a list is broken up. */
  readonly maxWidth: number
}

function writeNode(node: Writable, options: WriteOptions): string {
  if (Array.isArray(node)) return writeList(node as readonly Writable[], options)
  // Scheme spells booleans `#t`/`#f`; the reader accepts nothing else.
  if (typeof node === 'boolean') return node ? '#t' : '#f'
  if (typeof node === 'number') return String(node)
  if (typeof node === 'string') return quote(node)
  if (isString(node as Raw)) return quote((node as SexpString).value)
  if (isSymbol(node as Raw)) {
    const { value } = node as SexpSymbol
    // A symbol the reader could not read back is written as a string instead:
    // emitting unreadable text is worse than changing the node's kind.
    return SYMBOL_UNSAFE.test(value) || value === '' ? quote(value) : value
  }
  return quote(String(node))
}

function writeList(node: readonly Writable[], options: WriteOptions): string {
  if (node.length === 0) return '()'
  const inline = `(${node.map(child => writeNode(child, options)).join(' ')})`
  if (isFlat(node) || inline.length + options.depth * options.indentText.length <= options.maxWidth) {
    return inline
  }
  const inner = options.depth + 1
  const pad = options.indentText.repeat(inner)
  // A head atom stays on the opening line — `(connection` then one child per
  // line — which is how these documents are read by hand. Without a head atom
  // every child is indented and the closing paren sits on its own line.
  const head = node[0] !== undefined && !Array.isArray(node[0]) ? writeNode(node[0], options) : undefined
  const rest = head === undefined ? node : node.slice(1)
  const children = rest
    .map(child => `${pad}${writeNode(child, { ...options, depth: inner })}`)
    .join('\n')
  if (head === undefined) {
    const close = options.indentText.repeat(options.depth)
    return `(${children}\n${close})`
  }
  return `(${head}\n${children})`
}

/**
 * Write one node.
 *
 * Lists of atoms stay on one line; nested lists break onto their own lines once
 * the result would pass `maxWidth`, which keeps a hand-readable document tidy
 * without a formatting pass of its own.
 *
 * @param node - the node to serialise.
 * @param options - layout controls.
 * @returns text the reader accepts, and reads back as the same node.
 */
export function write(
  node: Writable,
  options: { indentText?: string; maxWidth?: number } = {},
): string {
  return writeNode(node, {
    depth: 0,
    indentText: options.indentText ?? '  ',
    maxWidth: options.maxWidth ?? 80,
  })
}

/**
 * Write every top-level form, one per line.
 *
 * The inverse of `readAll`: `writeAll(readAll(text))` yields a document whose
 * forms are the ones that were read.
 *
 * @param forms - the top-level forms.
 * @param options - layout controls, as for `write`.
 * @returns the document.
 */
export function writeAll(
  forms: readonly Writable[],
  options: { indentText?: string; maxWidth?: number } = {},
): string {
  return forms.map(form => write(form, options)).join('\n')
}
