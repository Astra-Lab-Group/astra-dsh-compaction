import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import { readAll, type Raw } from '../src/index.ts'
import { sym, str, write, writeAll, type Writable } from '../src/write.ts'

/**
 * The contract is a round trip: whatever the reader accepts, the writer emits,
 * and reading that back yields the same nodes. Symbols and strings are kept
 * apart on purpose — `(role orchestrator)` and `(role "orchestrator")` are
 * different documents.
 */
function roundTrip(node: Writable): Raw {
  const [form] = readAll(write(node))
  assert.ok(form !== undefined, `write produced nothing for ${JSON.stringify(node)}`)
  return form
}

function shape(node: Raw): unknown {
  if (Array.isArray(node)) return node.map(shape)
  if (typeof node === 'object' && node !== null && 'kind' in node) {
    return { kind: node.kind, value: node.value }
  }
  return node
}

/** The shape a `Writable` is expected to have once written and read back. */
function expected(node: Writable): unknown {
  if (Array.isArray(node)) return node.map(child => expected(child as Writable))
  if (typeof node === 'string') return { kind: 'string', value: node }
  if (typeof node === 'object' && node !== null && 'kind' in node) {
    return { kind: node.kind, value: node.value }
  }
  return node
}

describe('write', () => {
  it('writes atoms the reader reads back unchanged', () => {
    assert.deepEqual(shape(roundTrip(42)), 42)
    assert.deepEqual(shape(roundTrip(-7)), -7)
    assert.deepEqual(shape(roundTrip(true)), true)
    assert.deepEqual(shape(roundTrip(false)), false)
  })

  it('keeps a marked symbol a symbol and a plain string a string', () => {
    const symbol = roundTrip(sym('orchestrator'))
    const string = roundTrip('orchestrator')
    assert.deepEqual(shape(symbol), { kind: 'symbol', value: 'orchestrator' })
    assert.deepEqual(shape(string), { kind: 'string', value: 'orchestrator' })
  })

  it('round-trips an explicitly marked string', () => {
    assert.deepEqual(shape(roundTrip(str('has space'))), { kind: 'string', value: 'has space' })
  })

  it('escapes quotes, backslashes and newlines so the string survives', () => {
    const value = 'a "quoted" \\ value\nwith a tab\there'
    const read = roundTrip(value)
    assert.deepEqual(shape(read), { kind: 'string', value })
  })

  it('writes a symbol the reader could not read back as a string instead', () => {
    // Whitespace and parens would split or terminate the token; quoting is the
    // only form that reads back as one node.
    const read = roundTrip(sym('has space'))
    assert.deepEqual(shape(read), { kind: 'string', value: 'has space' })
  })

  it('keeps a flat list on one line and breaks a nested one', () => {
    const flat = write([sym('a'), 1, 2])
    assert.equal(flat, '(a 1 2)')

    const nested = write([sym('connection'), [sym('id'), sym('test-agent')], [sym('port'), 9901]], {
      maxWidth: 20,
    })
    assert.equal(nested, '(connection\n  (id test-agent)\n  (port 9901))')
  })

  it('writes an empty list as ()', () => {
    assert.equal(write([]), '()')
  })

  it('round-trips a document with several top-level forms', () => {
    const forms: Writable[] = [
      [sym('connections'), [sym('version'), 1]],
      [sym('connection'), [sym('id'), sym('test-agent')], [sym('url'), 'http://10.0.0.1:9901']],
    ]
    const text = writeAll(forms)
    const read = readAll(text)
    assert.deepEqual(read.map(shape), forms.map(expected))
  })

  it('keeps a realistic connection document stable', () => {
    const document: Writable = [
      sym('connections'),
      [sym('version'), 1],
      [
        sym('connection'),
        [sym('id'), sym('test-agent')],
        [sym('label'), 'Test Agent'],
        [sym('kind'), sym('attach')],
        [sym('url'), 'http://10.0.0.1:9901'],
        [sym('credential'), sym('env:TEST_TOKEN')],
        [sym('default'), true],
      ],
    ]
    const first = write(document)
    const second = write(readAll(first)[0] as Raw)
    assert.equal(second, first, 'writing a read document must not change it')
  })
})
