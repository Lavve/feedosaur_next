import { expect, it } from 'vitest'
import { DAY_MS, HOUR_MS } from '@/constants/time'
import { countFetch, getFetchCounts } from '@/lib/db/fetchCounts'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

it('counts the fetches of the last day', () => {
  const now = Date.now()
  expect(getFetchCounts(now)).toEqual({ fetched: 0, withNew: 0, failed: 0 })

  countFetch('failed', now - DAY_MS)
  countFetch('new', now - 5 * HOUR_MS)
  countFetch('nothingNew', now)
  countFetch('failed', now)

  expect(getFetchCounts(now)).toEqual({ fetched: 3, withNew: 1, failed: 1 })
  expect(getFetchCounts(now + 2 * DAY_MS).fetched).toBe(0)
})
