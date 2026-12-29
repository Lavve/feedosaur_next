import { expect, it, vi } from 'vitest'
import { transaction } from '@/lib/db/client'
import {
  countFailedSince,
  saveFeedError,
  saveFeedSuccess,
} from '@/lib/db/feeds'
import { setSubscriptionPaused } from '@/lib/db/subscriptions'
import { FeedError } from '@/lib/feeds/errors'
import { createTestFeed, createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const START = 1_800_000_000_000

const addFeed = (userId: number, name: string) =>
  createTestFeed(userId, `https://example.com/${name}`)

const fail = (feedId: number, at: number) => {
  vi.spyOn(Date, 'now').mockReturnValue(at)
  transaction(() => saveFeedError(feedId, 1, new FeedError('dns', 'Not found')))
}

it('counts the feeds of the user that failed in this fetch', () => {
  const rex = createTestUser()
  const [now, earlier, paused, works] = ['a', 'b', 'c', 'd'].map(name =>
    addFeed(rex, name)
  )
  const hers = addFeed(createTestUser('Trixie'), 'hers')

  fail(earlier.feedId, START - 1)
  fail(now.feedId, START)
  fail(hers.feedId, START)
  fail(works.feedId, START)
  saveFeedSuccess(works.feedId, null)
  fail(paused.feedId, START)
  transaction(() => setSubscriptionPaused(rex, paused.subscriptionId, true))

  expect(countFailedSince(rex, START)).toBe(1)
})
