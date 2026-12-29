import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DAY_MS, HOUR_MS } from '@/constants/time'
import {
  getLastingCheckFailure,
  getLatestVersion,
  isUpdateCheckDue,
  saveUpdateCheck,
  saveUpdateCheckFailure,
} from '@/lib/db/appUpdates'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const NOW = Date.UTC(2026, 11, 26, 12)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW })
  saveUpdateCheck({ version: '9999.1.1', notes: { news: [], fixes: [] } })
})

afterEach(() => {
  vi.useRealTimers()
})

it('tries again after a failure, and keeps what it knew', () => {
  vi.setSystemTime(NOW + 7 * HOUR_MS)
  saveUpdateCheckFailure('noContact')
  expect(isUpdateCheckDue()).toBe(true)
  expect(getLatestVersion()).toMatchObject({
    version: '9999.1.1',
    checkedAt: NOW,
  })
})

it('only shows a failure that has lasted', () => {
  saveUpdateCheckFailure('noContact')
  expect(getLastingCheckFailure()).toBeNull()
  vi.setSystemTime(NOW + DAY_MS)
  expect(getLastingCheckFailure()).toBe('noContact')
})
