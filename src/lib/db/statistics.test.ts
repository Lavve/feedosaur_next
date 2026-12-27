import { expect, it } from 'vitest'
import { DAY_MS } from '@/constants/time'
import { transaction } from '@/lib/db/client'
import { saveFeedError, saveFeedSuccess } from '@/lib/db/feeds'
import { getArticlesPerDay, getFailingFeeds } from '@/lib/db/statistics'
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

it('shows no address or link of a feed that only others follow', () => {
  const admin = createTestUser('Admin')
  const { feedId } = createTestFeed(
    createTestUser(),
    'https://rex:secret@example.com/feed?key=secret'
  )
  transaction(() =>
    saveFeedError(feedId, 2, new FeedError('timeout', 'No answer'))
  )

  expect(getFailingFeeds(admin).feeds).toMatchObject([
    { title: 'example.com', subscriptionId: null, icon: null },
  ])
})
