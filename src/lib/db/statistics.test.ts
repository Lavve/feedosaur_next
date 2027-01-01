import { expect, it } from 'vitest'
import { DAY_MS, HOUR_MS, MINUTE_MS } from '@/constants/time'
import { getDb, transaction } from '@/lib/db/client'
import { saveFeedError, saveFeedSuccess } from '@/lib/db/feeds'
import {
  getArticlesPerDay,
  getFailingFeeds,
  getFeedQueue,
} from '@/lib/db/statistics'
import { FeedError } from '@/lib/feeds/errors'
import {
  createTestFeed,
  createTestUser,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const NO_DETAILS = {
  title: null,
  language: null,
  siteUrl: null,
  iconUrl: null,
  etag: null,
  lastModified: null,
}

it('counts new articles by day, but not those of the first fetch', () => {
  const { feedId } = createTestFeed(createTestUser())
  saveTestArticles(feedId, ['A', 'B', 'C'])
  saveFeedSuccess(feedId, NO_DETAILS)
  saveTestArticles(feedId, ['A', 'D'])
  saveTestArticles(feedId, ['E'])

  expect(getArticlesPerDay().at(-1)?.count).toBe(2)
  const tomorrow = getArticlesPerDay(Date.now() + DAY_MS)
  expect(tomorrow.slice(-2).map(({ count }) => count)).toEqual([2, 0])
})

it('counts the feeds that should have been fetched a while ago', () => {
  const userId = createTestUser()
  const now = Date.now()
  const dueAt = {
    hourAgo: now - HOUR_MS,
    justNow: now - MINUTE_MS,
    later: now + HOUR_MS,
    paused: now - DAY_MS,
  }
  for (const [name, time] of Object.entries(dueAt)) {
    const { feedId, subscriptionId } = createTestFeed(
      userId,
      `https://example.com/${name}`
    )
    getDb()
      .prepare('UPDATE feeds SET next_fetch_at = ? WHERE id = ?')
      .run(time, feedId)
    if (name === 'paused') {
      getDb()
        .prepare('UPDATE subscriptions SET paused_at = ? WHERE id = ?')
        .run(now, subscriptionId)
    }
  }

  expect(getFeedQueue(now)).toEqual({ count: 1, longestMs: HOUR_MS })
  expect(getFeedQueue(now - 2 * HOUR_MS)).toEqual({ count: 0, longestMs: 0 })
})

it('shows no address or link of a feed that only others follow', () => {
  const admin = createTestUser('Admin')
  const { feedId } = createTestFeed(
    createTestUser(),
    'https://rex:secret@example.com/feed?key=secret'
  )
  transaction(() =>
    saveFeedError(feedId, 2, new FeedError('timeout', 'No answer'))
  )

  expect(getFailingFeeds(admin)).toMatchObject([
    { title: 'example.com', subscriptionId: null, icon: null },
  ])
})
