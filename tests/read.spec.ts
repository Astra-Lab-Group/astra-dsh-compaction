import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import {
  SexpSyntaxError,
  head,
  isString,
  isSymbol,
  readAll,
  textOf,
  type Raw,
} from '../src/index.ts'

/**
 * The reader is the half of the contract the writer suite only exercises as its
 * inverse. A document is read on its own terms as well: hand-written
 * configuration never went through `write`, so the reader has to accept what a
 * person would type, and refuse what is not data with an error that says where.
 */
function shape(node: Raw): unknown {
  if (Array.isArray(node)) return node.map(shape)
  if (typeof node === 'object' && node !== null && 'kind' in node) {
    return { kind: node.kind, value: node.value }
  }
  return node
}

function only(text: string): Raw {
  const forms = readAll(text)
  assert.equal(forms.length, 1, `expected one form, got ${String(forms.length)}`)
  return forms[0] as Raw
}

describe('readAll', () => {
  it('reads nothing from an empty or whitespace-only document', () => {
    assert.deepEqual(readAll(''), [])
    assert.deepEqual(readAll('   \n\t  '), [])
  })

  it('reads a symbol as a marker, not as text', () => {
    const node = only('orchestrator')
    assert.ok(isSymbol(node), 'a bare token is a symbol')
    assert.equal(textOf(node), 'orchestrator')
  })

  it('keeps a quoted string apart from a symbol of the same text', () => {
    const quoted = only('"orchestrator"')
    const bare = only('orchestrator')
    assert.ok(isString(quoted))
    assert.ok(isSymbol(bare))
    assert.deepEqual(shape(quoted), { kind: 'string', value: 'orchestrator' })
    assert.deepEqual(shape(bare), { kind: 'symbol', value: 'orchestrator' })
  })

  it('reads integers, negatives, decimals and booleans', () => {
    assert.deepEqual(shape(only('42')), 42)
    assert.deepEqual(shape(only('-7')), -7)
    assert.deepEqual(shape(only('3.5')), 3.5)
    assert.deepEqual(shape(only('-0.25')), -0.25)
    assert.deepEqual(shape(only('#t')), true)
    assert.deepEqual(shape(only('#f')), false)
  })

  it('keeps a number-like symbol a symbol when it is not a number', () => {
    // `1.2.3` is not a decimal, and a version string must survive as written
    // rather than being coerced into the number 1.2 and losing its tail.
    assert.deepEqual(shape(only('1.2.3')), { kind: 'symbol', value: '1.2.3' })
    assert.deepEqual(shape(only('1a')), { kind: 'symbol', value: '1a' })
  })

  it('reads nested lists', () => {
    const node = only('(connections (version 1) (connection (id local)))')
    assert.equal(head(node), 'connections')
    assert.deepEqual(shape(node), [
      { kind: 'symbol', value: 'connections' },
      [{ kind: 'symbol', value: 'version' }, 1],
      [{ kind: 'symbol', value: 'connection' }, [{ kind: 'symbol', value: 'id' }, { kind: 'symbol', value: 'local' }]],
    ])
  })

  it('reads an empty list', () => {
    assert.deepEqual(shape(only('()')), [])
  })

  it('reads several top-level forms in order', () => {
    const forms = readAll('(a 1)\n(b 2)')
    assert.equal(forms.length, 2)
    assert.equal(head(forms[0] as Raw), 'a')
    assert.equal(head(forms[1] as Raw), 'b')
  })

  it('treats a comment as running to the end of its line', () => {
    const forms = readAll('; the registry\n(a 1) ; trailing\n(b 2)')
    assert.equal(forms.length, 2)
    assert.equal(head(forms[0] as Raw), 'a')
    assert.equal(head(forms[1] as Raw), 'b')
  })

  it('treats a comma as whitespace, as a Scheme reader does', () => {
    assert.deepEqual(shape(only('(a, b)')), [
      { kind: 'symbol', value: 'a' },
      { kind: 'symbol', value: 'b' },
    ])
  })

  it('reads the escapes the writer emits', () => {
    assert.deepEqual(shape(only('"a\\nb\\tc"')), { kind: 'string', value: 'a\nb\tc' })
    assert.deepEqual(shape(only('"a\\"b"')), { kind: 'string', value: 'a"b' })
    assert.deepEqual(shape(only('"a\\\\b"')), { kind: 'string', value: 'a\\b' })
  })

  it('keeps an empty string empty', () => {
    assert.deepEqual(shape(only('""')), { kind: 'string', value: '' })
  })

  it('reads a symbol containing punctuation that is not a delimiter', () => {
    assert.deepEqual(shape(only('env:TEST_TOKEN')), { kind: 'symbol', value: 'env:TEST_TOKEN' })
    assert.deepEqual(shape(only('http://127.0.0.1:9901')), {
      kind: 'symbol',
      value: 'http://127.0.0.1:9901',
    })
  })
})

describe('readAll syntax errors', () => {
  function rejects(text: string, pattern: RegExp): SexpSyntaxError {
    try {
      readAll(text)
    } catch (error) {
      assert.ok(error instanceof SexpSyntaxError, `expected SexpSyntaxError, got ${String(error)}`)
      assert.match(error.message, pattern)
      return error
    }
    assert.fail(`expected ${JSON.stringify(text)} to be rejected`)
  }

  it('rejects an unterminated string and points at its opening quote', () => {
    const error = rejects('(a "unterminated)', /unterminated string/)
    assert.equal(error.offset, 3)
  })

  it('points at the deepest paren left open, not the outermost form', () => {
    // The reader recurses, so the list that actually runs out is the innermost
    // one still open. That is the position a person has to repair, which is
    // why it is reported rather than the start of the top-level form.
    assert.equal(rejects('(a (b c)', /unterminated list/).offset, 0, 'outer list runs out')
    assert.equal(rejects('((a (b', /unterminated list/).offset, 4, 'the innermost paren runs out')
    assert.equal(rejects('(a) (b', /unterminated list/).offset, 4, 'the second form runs out')
    assert.equal(rejects('(a (b) c', /unterminated list/).offset, 0, 'the outer list runs out')
  })

  it('rejects a closing paren with no matching opening one', () => {
    rejects('(a 1))', /unexpected \)/)
  })

  it('rejects a quote form and says why, at the quote', () => {
    // Quote forms are not data: a consumer that needs them should derive the
    // document through Guile instead, and the error says so.
    const error = rejects("'(a 1)", /quote forms are not data/)
    assert.equal(error.offset, 0)
  })

  it('reports the offset in the message as well as on the error', () => {
    const error = rejects('(a "x', /at offset 3/)
    assert.equal(error.offset, 3)
    assert.equal(error.name, 'SexpSyntaxError')
  })
})

describe('accessors', () => {
  it('head returns the leading symbol of a list and nothing otherwise', () => {
    assert.equal(head(only('(connection (id local))')), 'connection')
    assert.equal(head(only('(1 2)')), undefined, 'a number does not head a list')
    assert.equal(head(only('sym')), undefined, 'an atom is not a list')
    assert.equal(head(only('()')), undefined)
  })

  it('textOf unwraps markers and scalars and gives up on lists', () => {
    assert.equal(textOf(only('sym')), 'sym')
    assert.equal(textOf(only('"str"')), 'str')
    assert.equal(textOf(only('42')), '42')
    assert.equal(textOf(only('#t')), 'true')
    assert.equal(textOf(only('(a b)')), undefined)
  })

  it('isString and isSymbol do not confuse a list for a marker', () => {
    const list = only('(a b)')
    assert.equal(isString(list), false)
    assert.equal(isSymbol(list), false)
    assert.equal(isString(only('42')), false, 'a number is not a string marker')
  })
})
