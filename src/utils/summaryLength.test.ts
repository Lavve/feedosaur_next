import { expect, it } from 'vitest'
import { describeSummaryLength } from '@/utils/summaryLength'

it.each([
  [100, 800, 'at most 2 short sentences and 200 characters'],
  [820, 800, 'at most 2 short sentences and 250 characters'],
  [1500, 800, 'at most 3 short sentences and 450 characters'],
  [20_000, 800, 'at most 6 short sentences and 800 characters'],
  [20_000, 500, 'at most 4 short sentences and 500 characters'],
])('follows a text of %i characters, up to %i', (length, max, expected) => {
  expect(describeSummaryLength(length, max)).toBe(expected)
})
