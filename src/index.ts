/**
 * A reader for the data subset of S-expressions.
 *
 * The registry is configuration, and the project's configuration SSOT is Guile
 * Scheme. Consumers do not need a Scheme interpreter — they need to read lists,
 * symbols, strings and numbers — which is exactly the "read the data subset
 * directly" path the convention allows.
 *
 * Deliberately not supported: quote forms, vectors, characters, reader macros,
 * and comments beyond `;` to end of line. A registry that needs them is not data
 * any more, and should be derived through Guile at build time instead.
 *
 * @module @astra-lab-group/astra-dsh-constellation/sexp
 */

/** A parsed node: a list, a symbol, a string, a number, or a boolean. */
export type Sexp = readonly SexpNode[] | SexpNode
export type SexpNode = string | number | boolean | readonly SexpNode[]

/** Raised when the text is not a readable S-expression document. */
export class SexpSyntaxError extends Error {
  constructor(message: string, readonly offset: number) {
    super(`${message} (at offset ${String(offset)})`)
    this.name = 'SexpSyntaxError'
  }
}

/** Marker wrapping a string so a symbol and a string stay distinguishable. */
export interface SexpString {
  readonly kind: 'string'
  readonly value: string
}

/** Marker wrapping a symbol. */
export interface SexpSymbol {
  readonly kind: 'symbol'
  readonly value: string
}

/** A node after reading, before conversion. */
export type Raw = SexpString | SexpSymbol | number | boolean | readonly Raw[]

interface ReaderState {
  readonly text: string
  index: number
}

function skipWhitespaceAndComments(state: ReaderState): void {
  for (;;) {
    const char = state.text[state.index]
    if (char === undefined) return
    if (char === ';') {
      while (state.index < state.text.length && state.text[state.index] !== '\n') state.index += 1
      continue
    }
    if (/\s|,/.test(char)) {
      state.index += 1
      continue
    }
    return
  }
}

function readString(state: ReaderState): SexpString {
  const start = state.index
  state.index += 1 // opening quote
  let value = ''
  for (;;) {
    const char = state.text[state.index]
    if (char === undefined) throw new SexpSyntaxError('unterminated string', start)
    state.index += 1
    if (char === '"') return { kind: 'string', value }
    if (char === '\\') {
      const escaped = state.text[state.index]
      state.index += 1
      value += escaped === 'n' ? '\n' : escaped === 't' ? '\t' : (escaped ?? '')
      continue
    }
    value += char
  }
}

function readAtom(state: ReaderState): SexpSymbol | number | boolean {
  const start = state.index
  while (state.index < state.text.length && !/[\s(),]/.test(state.text[state.index] ?? '')) {
    state.index += 1
  }
  const token = state.text.slice(start, state.index)
  if (token === '#t') return true
  if (token === '#f') return false
  if (/^-?\d+$/.test(token)) return Number.parseInt(token, 10)
  if (/^-?\d+\.\d+$/.test(token)) return Number.parseFloat(token)
  return { kind: 'symbol', value: token }
}

function readList(state: ReaderState): Raw[] {
  const open = state.index
  state.index += 1 // '('
  const items: Raw[] = []
  for (;;) {
    skipWhitespaceAndComments(state)
    const char = state.text[state.index]
    if (char === undefined) throw new SexpSyntaxError('unterminated list', open)
    if (char === ')') {
      state.index += 1
      return items
    }
    items.push(readNode(state))
  }
}

function readNode(state: ReaderState): Raw {
  skipWhitespaceAndComments(state)
  const char = state.text[state.index]
  if (char === undefined) throw new SexpSyntaxError('unexpected end of input', state.index)
  if (char === '(') return readList(state)
  if (char === ')') throw new SexpSyntaxError('unexpected )', state.index)
  if (char === '"') return readString(state)
  if (char === "'") throw new SexpSyntaxError('quote forms are not data; derive the view instead', state.index)
  return readAtom(state)
}

/**
 * Read every top-level form.
 *
 * @param text - the document.
 * @returns the forms, in order.
 * @throws SexpSyntaxError when the text is not readable.
 */
export function readAll(text: string): Raw[] {
  const state: ReaderState = { text, index: 0 }
  const forms: Raw[] = []
  for (;;) {
    skipWhitespaceAndComments(state)
    if (state.index >= text.length) return forms
    forms.push(readNode(state))
  }
}

/** Whether a node is a marker rather than a list. */
export function isString(node: Raw): node is SexpString {
  // `Array.isArray` does not narrow a `readonly T[]` union member, so the
  // marker check discriminates instead of the array test.
  return typeof node === 'object' && node !== null && 'kind' in node && node.kind === 'string'
}

/** Whether a node is a symbol. */
export function isSymbol(node: Raw): node is SexpSymbol {
  return typeof node === 'object' && node !== null && 'kind' in node && node.kind === 'symbol'
}

/** The head symbol of a list, when it has one. */
export function head(node: Raw): string | undefined {
  if (!Array.isArray(node)) return undefined
  const first = node[0]
  return isSymbol(first) ? first.value : undefined
}

/** Unwrap a string or symbol to its text. */
export function textOf(node: Raw): string | undefined {
  if (isString(node)) return node.value
  if (isSymbol(node)) return node.value
  if (typeof node === 'string') return node
  if (typeof node === 'number' || typeof node === 'boolean') return String(node)
  return undefined
}

// The writer is the reader's inverse; re-exported here so a consumer imports
// the package root for both directions.
export { sym, str, write, writeAll, type Writable } from './write.ts'
