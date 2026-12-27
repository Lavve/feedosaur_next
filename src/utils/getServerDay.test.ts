import { afterEach, expect, it, vi } from 'vitest'
import { DAY_MS } from '@/constants/time'
import { getServerDay } from '@/utils/getServerDay'

afterEach(() => {
  vi.unstubAllEnvs()
})

it('starts a new day at midnight on the clock of the server', () => {
  vi.stubEnv('TZ', 'Europe/Stockholm')
  const newYear = Date.UTC(2026, 0, 1)
  expect(getServerDay(Date.UTC(2025, 11, 31, 22, 59))).toBe(newYear - DAY_MS)
  expect(getServerDay(Date.UTC(2025, 11, 31, 23, 0))).toBe(newYear)
})

it('has no gap when the clocks change', () => {
  vi.stubEnv('TZ', 'Europe/Stockholm')
  const saturday = getServerDay(Date.UTC(2026, 2, 28, 12))
  expect(getServerDay(Date.UTC(2026, 2, 29, 12)) - saturday).toBe(DAY_MS)
  expect(getServerDay(Date.UTC(2026, 2, 30, 12)) - saturday).toBe(2 * DAY_MS)
})
