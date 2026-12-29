import { expect } from 'chai'

import {
  toType,
  isTheme,
  escapeString,
  appendJsonPath,
  getJsonPath
} from './../../../../src/js/helpers/util'

describe('toType', function () {
  it('toType object', function () {
    const test = { a: true }
    expect(toType(test)).to.equal('object')
  })

  it('toType string', function () {
    const test = 'test'
    expect(toType(test)).to.equal('string')
  })

  it('toType string', function () {
    const test = false
    expect(toType(test)).to.equal('boolean')
  })

  it('toType date', function () {
    const test = new Date()
    expect(toType(test)).to.equal('date')
  })

  it('toType float', function () {
    const test = -3.14156
    expect(toType(test)).to.equal('float')
  })

  it('toType function', function () {
    const test = () => {}
    expect(toType(test)).to.equal('function')
  })

  it('toType integer', function () {
    const test = 5
    expect(toType(test)).to.equal('integer')
  })

  it('toType integer boundaries and values larger than 32 bits', function () {
    expect(toType(0)).to.equal('integer')
    expect(toType(-0)).to.equal('integer')
    expect(toType(2147483647)).to.equal('integer')
    expect(toType(-2147483648)).to.equal('integer')
    expect(toType(2147483648)).to.equal('integer')
    expect(toType(-2147483649)).to.equal('integer')
    expect(toType(1700000000000)).to.equal('integer')
    expect(toType(Number.MAX_SAFE_INTEGER)).to.equal('integer')
    expect(toType(Number.MIN_SAFE_INTEGER)).to.equal('integer')
    expect(toType(Number.MAX_SAFE_INTEGER + 1)).to.equal('integer')
    expect(toType(Number.MIN_SAFE_INTEGER - 1)).to.equal('integer')
  })

  it('toType float larger than 32 bits', function () {
    expect(toType(2147483648.5)).to.equal('float')
    expect(toType(-2147483649.5)).to.equal('float')
  })

  it('toType non-finite number', function () {
    expect(toType(Infinity)).to.equal('float')
    expect(toType(-Infinity)).to.equal('float')
  })

  it('toType NaN', function () {
    const test = NaN
    expect(toType(test)).to.equal('nan')
  })

  it('toType null', function () {
    const test = null
    expect(toType(test)).to.equal('null')
  })

  it('toType regexp', function () {
    const test = /[0-9]/
    expect(toType(test)).to.equal('regexp')
  })

  it('toType regexp', function () {
    const test = undefined
    expect(toType(test)).to.equal('undefined')
  })
})

describe('escapeString', function () {
  it('escape \\\\', function () {
    const test = '\\'
    expect(escapeString(test)).to.equal('\\\\')
  })
  it('escape \\n', function () {
    const test = '\n'
    expect(escapeString(test)).to.equal('\\n')
  })
  it('escape \\t', function () {
    const test = '\t'
    expect(escapeString(test)).to.equal('\\t')
  })
  it('escape \\r', function () {
    const test = '\r'
    expect(escapeString(test)).to.equal('\\r')
  })
  it('escape \\f', function () {
    const test = '\f'
    expect(escapeString(test)).to.equal('\\f')
  })
  it('escape \\\\n', function () {
    const test = '\\n'
    expect(escapeString(test)).to.equal('\\\\n')
  })
})

describe('isTheme', function () {
  it('isTheme valid theme', function () {
    const test = {
      scheme: 'rjv-grey',
      author: 'mac gainor',
      base00: 'rgba(1, 1, 1, 0)',
      base01: 'rgba(1, 1, 1, 0.1)',
      base02: 'rgba(0, 0, 0, 0.2)',
      base03: 'rgba(1, 1, 1, 0.3)',
      base04: 'rgba(0, 0, 0, 0.4)',
      base05: 'rgba(1, 1, 1, 0.5)',
      base06: 'rgba(1, 1, 1, 0.6)',
      base07: 'rgba(1, 1, 1, 0.7)',
      base08: 'rgba(1, 1, 1, 0.8)',
      base09: 'rgba(1, 1, 1, 0.8)',
      base0A: 'rgba(1, 1, 1, 0.8)',
      base0B: 'rgba(1, 1, 1, 0.8)',
      base0C: 'rgba(1, 1, 1, 0.8)',
      base0D: 'rgba(1, 1, 1, 0.8)',
      base0E: 'rgba(1, 1, 1, 0.8)',
      base0F: 'rgba(1, 1, 1, 0.8)'
    }
    expect(isTheme(test)).to.equal(true)
  })

  it('isTheme invalid theme', function () {
    const test = {
      scheme: 'rjv-grey',
      author: 'mac gainor',
      base00: 'rgba(1, 1, 1, 0)',
      base01: 'rgba(1, 1, 1, 0.1)',
      base02: 'rgba(0, 0, 0, 0.2)',
      base03: 'rgba(1, 1, 1, 0.3)',
      base04: 'rgba(0, 0, 0, 0.4)',
      base05: 'rgba(1, 1, 1, 0.5)',
      base06: 'rgba(1, 1, 1, 0.6)',
      base08: 'rgba(1, 1, 1, 0.8)',
      base09: 'rgba(1, 1, 1, 0.8)',
      base0A: 'rgba(1, 1, 1, 0.8)',
      base0B: 'rgba(1, 1, 1, 0.8)',
      base0C: 'rgba(1, 1, 1, 0.8)',
      base0D: 'rgba(1, 1, 1, 0.8)',
      base0E: 'rgba(1, 1, 1, 0.8)',
      base0F: 'rgba(1, 1, 1, 0.8)'
    }
    expect(isTheme(test)).to.equal(false)
  })

  it('isTheme object', function () {
    const test = { a: true }
    expect(isTheme(test)).to.equal(false)
  })

  it('isTheme number', function () {
    const test = 50
    expect(isTheme(test)).to.equal(false)
  })
})

describe('appendJsonPath', function () {
  it('uses dot notation for valid identifier keys', function () {
    expect(appendJsonPath('$', 'foo')).to.equal('$.foo')
    expect(appendJsonPath('$.foo', '_bar2')).to.equal('$.foo._bar2')
    expect(appendJsonPath(undefined, 'rootKey')).to.equal('$.rootKey')
  })

  it('uses bracket index notation for array items', function () {
    expect(appendJsonPath('$', '0', true)).to.equal('$[0]')
    expect(appendJsonPath('$.items', 100, true)).to.equal('$.items[100]')
  })

  it('uses escaped bracket notation for non-identifier object keys', function () {
    expect(appendJsonPath('$', '0')).to.equal("$['0']")
    expect(appendJsonPath('$', '')).to.equal("$['']")
    expect(appendJsonPath('$.a', 'b-c')).to.equal("$.a['b-c']")
    expect(appendJsonPath('$.a', 'b.c')).to.equal("$.a['b.c']")
    expect(appendJsonPath('$.a', 'b c')).to.equal("$.a['b c']")
    expect(appendJsonPath('$', "a'b\\c\nd")).to.equal("$['a\\'b\\\\c\\nd']")
  })

  it('escapes all U+0000-U+001F control characters in JSONPath keys', function () {
    expect(appendJsonPath('$', 'a\bb')).to.equal("$['a\\bb']")
    expect(appendJsonPath('$', '\x00\x01\x0b\x1b\x1f')).to.equal(
      "$['\\u0000\\u0001\\u000b\\u001b\\u001f']"
    )
    expect(appendJsonPath('$', '\b\t\n\f\r')).to.equal("$['\\b\\t\\n\\f\\r']")
  })
})

describe('getJsonPath', function () {
  it('returns root path for empty or single-element namespaces', function () {
    expect(getJsonPath()).to.equal('$')
    expect(getJsonPath([])).to.equal('$')
    expect(getJsonPath(['root'])).to.equal('$')
  })

  it('builds a JSONPath skipping the root display name', function () {
    expect(getJsonPath(['root', 'user', 'first-name'])).to.equal(
      "$.user['first-name']"
    )
  })
})
