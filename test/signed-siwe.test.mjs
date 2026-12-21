import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSignedSiwe } from '../lib/signed-siwe.ts'

const raw = `example.com wants you to sign in with your Ethereum account:
0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2


URI: https://example.com
Version: 1
Chain ID: 1
Nonce: 12345678
Issued At: 2024-02-29T12:00:00Z`

test('only accepts the original signed string', () => {
  const message = parseSignedSiwe(raw)
  assert.equal(message.prepareMessage(), raw)
  assert.throws(() => parseSignedSiwe({ ...message }))
})

test('all supplied timestamps must represent instants', () => {
  const unsupported = '2016-12-31T23:59:60Z'
  assert.throws(() =>
    parseSignedSiwe(raw.replace('2024-02-29T12:00:00Z', unsupported)),
  )
  for (const field of ['Expiration Time', 'Not Before']) {
    assert.throws(() => parseSignedSiwe(`${raw}\n${field}: ${unsupported}`))
    const valid = `${raw}\n${field}: 2024-02-29T13:00:00.010+01:00`
    assert.equal(parseSignedSiwe(valid).prepareMessage(), valid)
  }
})
