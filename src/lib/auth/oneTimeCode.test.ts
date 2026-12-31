import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { encodeBase32 } from '@/lib/auth/base32'
import { findCodeStep } from '@/lib/auth/oneTimeCode'

// The secret and the codes are the examples in RFC 6238
const SECRET = encodeBase32(Buffer.from('12345678901234567890'))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
})
afterEach(() => {
  vi.useRealTimers()
})

it.each([
  [59, '287082'],
  [1111111109, '081804'],
  [20000000000, '353130'],
])('gives the same codes as the apps, at %i seconds', (seconds, code) => {
  vi.setSystemTime(seconds * 1000)
  expect(findCodeStep(SECRET, code)).toBe(Math.floor(seconds / 30))
})

it('accepts a clock that is half a minute wrong, but not more', () => {
  for (const [seconds, step] of [
    [1111111079, 37037036],
    [1111111139, 37037036],
    [1111111140, null],
  ] as const) {
    vi.setSystemTime(seconds * 1000)
    expect(findCodeStep(SECRET, '081804')).toBe(step)
  }
})
