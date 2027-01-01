import { beforeEach, describe, expect, it } from 'vitest'
import { DAY_MS } from '@/constants/time'
import { getArticlePage } from '@/lib/db/articleLists'
import { setRead } from '@/lib/db/articleStates'
import { getCategories } from '@/lib/db/categories'
import { getDb, transaction } from '@/lib/db/client'
import { getDueFeeds, saveFeedError, saveFeedSuccess } from '@/lib/db/feeds'
import {
  addSubscription,
  changeSubscription,
  countFailingFeeds,
  getSubscriptionDetails,
  getSubscriptionGroups,
  moveSubscription,
  removeSubscription,
  setSubscriptionPaused,
} from '@/lib/db/subscriptions'
import { FeedError } from '@/lib/feeds/errors'
import {
  ALL_ARTICLES,
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
  UNREAD,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const URL = 'https://example.com/feed'
const NEW_URL = 'https://example.com/new'

let userId = 0

beforeEach(() => {
  userId = createTestUser()
})

const countFeeds = () =>
  Number(getDb().prepare('SELECT COUNT(*) AS count FROM feeds').get()?.count)
const countArticles = (user: number) =>
  getArticlePage(user, ALL_ARTICLES).articles.length
const getFeed = (id: number, url = URL) => ({
  id,
  url,
  etag: null,
  lastModified: null,
  errorCount: 0,
})

describe('adding', () => {
  it('shares the feed between users, but never adds it twice for one', () => {
    createTestFeed(userId)
    createTestFeed(createTestUser('Trixie'))
    expect(countFeeds()).toBe(1)
    const again = transaction(() =>
      addSubscription(userId, {
        url: URL,
        title: 'Again',
        customTitle: null,
        category: null,
      })
    )
    expect(again).toBeNull()
  })

  it('gives a new category its look, and leaves one that exists', () => {
    const add = (url: string, color: 'blue' | 'pink') =>
      transaction(() =>
        addSubscription(userId, {
          url,
          title: url,
          customTitle: null,
          category: 'Fossils',
          categoryLook: { color, icon: 'science' },
        })
      )
    add('https://example.com/1', 'blue')
    add('https://example.com/2', 'pink')
    expect(getCategories(userId)).toMatchObject([
      { name: 'Fossils', color: 'blue', icon: 'science', feedCount: 2 },
    ])
  })
})

describe('removing', () => {
  it('removes the feed when nobody is left', () => {
    const other = createTestUser('Trixie')
    const mine = createTestFeed(userId)
    const theirs = createTestFeed(other)
    saveTestArticles(mine.feedId, ['A'])
    transaction(() => removeSubscription(userId, mine.subscriptionId))
    expect(countArticles(other)).toBe(1)
    transaction(() => removeSubscription(other, theirs.subscriptionId))
    expect(countFeeds()).toBe(0)
  })

  it('does nothing for the subscription of someone else', () => {
    const { subscriptionId } = createTestFeed(userId)
    const other = createTestUser('Trixie')
    transaction(() => removeSubscription(other, subscriptionId))
    expect(getSubscriptionDetails(other, subscriptionId)).toBeNull()
    expect(getSubscriptionDetails(userId, subscriptionId)).not.toBeNull()
  })
})

describe('moving to another address', () => {
  const move = (user: number, subscriptionId: number, feedId: number) =>
    transaction(() =>
      moveSubscription(user, subscriptionId, getFeed(feedId), {
        url: NEW_URL,
        title: 'New',
      })
    )

  it('keeps the articles', () => {
    const { feedId, subscriptionId } = createTestFeed(userId)
    saveTestArticles(feedId, ['A'])
    expect(move(userId, subscriptionId, feedId)).toBe(true)
    expect(countArticles(userId)).toBe(1)
    expect(getSubscriptionDetails(userId, subscriptionId)?.url).toBe(NEW_URL)
  })

  it('leaves the old feed to the others', () => {
    const other = createTestUser('Trixie')
    const theirs = createTestFeed(other)
    const { feedId, subscriptionId } = createTestFeed(userId)
    move(userId, subscriptionId, feedId)
    expect(getSubscriptionDetails(other, theirs.subscriptionId)?.url).toBe(URL)
  })

  it('refuses when the user already has the new one', () => {
    createTestFeed(userId, NEW_URL)
    const { feedId, subscriptionId } = createTestFeed(userId)
    expect(move(userId, subscriptionId, feedId)).toBe(false)
  })
})

describe('failing', () => {
  const fail = (feedId: number, errorCount: number) => {
    saveFeedError(feedId, errorCount, new FeedError('dns', 'No network'))
    const [group] = getSubscriptionGroups(userId)
    return [group?.subscriptions[0]?.status, countFailingFeeds(userId)]
  }

  it('ignores a single error from a feed that has worked', () => {
    const { feedId } = createTestFeed(userId)
    saveTestArticles(feedId, ['A'])
    getDb()
      .prepare('UPDATE feeds SET last_article_at = ? WHERE id = ?')
      .run(Date.now(), feedId)
    expect(fail(feedId, 1)).toEqual(['ok', 0])
    expect(fail(feedId, 2)).toEqual(['failing', 1])
  })

  it('shows the first error of a feed that has never worked', () => {
    const { feedId } = createTestFeed(userId)
    expect(fail(feedId, 1)).toEqual(['failing', 1])
  })
})

describe('fetching', () => {
  const getDueUrls = () => getDueFeeds(10).map(({ url }) => url)

  it('starts at once with a new feed, and then waits', () => {
    const { feedId } = createTestFeed(userId)
    expect(getDueUrls()).toEqual([URL])
    saveFeedSuccess(feedId, null)
    expect(getDueUrls()).toEqual([])
  })

  it('leaves out a feed that everyone has paused', () => {
    const { subscriptionId } = createTestFeed(userId)
    transaction(() => setSubscriptionPaused(userId, subscriptionId, true))
    expect(getDueUrls()).toEqual([])
    transaction(() => setSubscriptionPaused(userId, subscriptionId, false))
    expect(getDueUrls()).toEqual([URL])
  })

  it('waits longer after every error', () => {
    const { feedId } = createTestFeed(userId)
    const getWait = (errorCount: number) => {
      saveFeedError(feedId, errorCount, new FeedError('timeout', 'Slow'))
      const row = getDb()
        .prepare('SELECT next_fetch_at FROM feeds WHERE id = ?')
        .get(feedId)
      return Number(row?.next_fetch_at) - Date.now()
    }
    expect(getWait(4)).toBeGreaterThan(getWait(1) * 4)
  })
})

describe('a feed whose articles are read after some days', () => {
  const change = (subscriptionId: number, readAfterDays: number | null) =>
    transaction(() =>
      changeSubscription(userId, subscriptionId, {
        customTitle: null,
        customSiteUrl: null,
        category: null,
        intervalMinutes: null,
        readAfterDays,
        hasFullArticles: null,
      })
    )
  const getUnread = () =>
    getArticlePage(userId, UNREAD)
      .articles.map(({ title }) => title)
      .sort()

  it('keeps what is new and what the user has marked as unread', () => {
    const { feedId, subscriptionId } = createTestFeed(userId)
    saveTestArticles(feedId, ['Old', 'Old but kept', 'New'])
    getDb()
      .prepare("UPDATE articles SET first_seen_at = ? WHERE title LIKE 'Old%'")
      .run(Date.now() - 4 * DAY_MS)
    setRead(userId, getArticleId('Old but kept'), false)

    change(subscriptionId, 7)
    expect(getUnread()).toEqual(['New', 'Old', 'Old but kept'])
    change(subscriptionId, 3)
    expect(getUnread()).toEqual(['New', 'Old but kept'])
    change(subscriptionId, null)
    expect(getUnread()).toEqual(['New', 'Old', 'Old but kept'])
  })
})
