import { expect, it } from 'vitest'
import { findDate, parseDate } from '@/utils/dates'

const NOON = Date.UTC(2026, 11, 26, 12)

it.each([
  'Sat, 26 Dec 2026 12:00:00 GMT',
  '2026-12-26T12:00:00Z',
  '2026-12-26T13:00:00+01:00',
  'Sat, 26 Dec 2026 13:00:00 CET',
  'Lör, 26 Dec 2026 12:00:00 GMT',
  'Mon, 26 Dec 2026 12:00:00 GMT',
])('reads %s', text => {
  expect(parseDate(text)).toBe(NOON)
})

it.each([null, undefined, '', 'yesterday'])('gives up on %j', text => {
  expect(parseDate(text)).toBeNull()
})

it('takes the first date that can be read', () => {
  expect(
    findDate([undefined, 'soon', '2026-12-26T12:00:00Z', '2020-01-01'])
  ).toBe(NOON)
})
