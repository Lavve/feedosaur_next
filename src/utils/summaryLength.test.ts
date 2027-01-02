import { expect, it } from 'vitest'
import { describeSummaryLength } from '@/utils/summaryLength'

it.each([
  [100, 800, 'en', 'at most 2 short sentences and 200 characters'],
  [820, 800, 'sv', 'at most 2 short sentences and 250 characters'],
  [1500, 800, 'en', 'at most 3 short sentences and 450 characters'],
  [20_000, 800, 'en', 'at most 6 short sentences and 800 characters'],
  [20_000, 500, 'en', 'at most 4 short sentences and 500 characters'],
  [20_000, 800, 'ja', 'at most 6 short sentences and 400 characters'],
] as const)(
  'follows a text of %i characters, up to %i in %s',
  (length, max, locale, expected) => {
    expect(describeSummaryLength(length, max, locale)).toBe(expected)
  }
)
