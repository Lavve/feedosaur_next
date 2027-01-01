import { afterEach, expect, it, vi } from 'vitest'
import { FETCH_NOW_MIN_AGE_MS } from '@/constants/feeds'
import { startFetchNow } from '@/lib/feeds/fetchPause'

afterEach(() => vi.useRealTimers())

it('fetches the same feed only once a minute', () => {
  vi.useFakeTimers()
  expect(startFetchNow(1)).toBe(true)
  expect(startFetchNow(1)).toBe(false)
  expect(startFetchNow(2)).toBe(true)

  vi.advanceTimersByTime(FETCH_NOW_MIN_AGE_MS - 1)
  expect(startFetchNow(1)).toBe(false)
  vi.advanceTimersByTime(1)
  expect(startFetchNow(1)).toBe(true)
})
