import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ARTICLES_PER_PAGE } from '@/constants/articles'
import { DAY_MS, HOUR_MS } from '@/constants/time'
import {
  getArticlePage,
  getListedArticles,
  getNewArticles,
} from '@/lib/db/articleLists'
import { readAll, setRead, setSaved, undoReadAll } from '@/lib/db/articleStates'
import { transaction } from '@/lib/db/client'
import { getCounts } from '@/lib/db/counts'
import {
  removeSubscription,
  setSubscriptionPaused,
} from '@/lib/db/subscriptions'
import {
  ALL_ARTICLES,
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
  UNREAD,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'
import type { ArticleQuery } from '@/types/articles'

startWithEmptyDatabase()

const NOW = Date.UTC(2026, 11, 26, 12)

let userId = 0
let feed: ReturnType<typeof createTestFeed>

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW })
  userId = createTestUser()
  feed = createTestFeed(userId)
})
afterEach(() => {
  vi.useRealTimers()
})

const getTitles = (query: ArticleQuery = UNREAD, user = userId) =>
  getArticlePage(user, query).articles.map(({ title }) => title)

describe('unread', () => {
  it('leaves out what was old when the feed was added', () => {
    saveTestArticles(feed.feedId, [
      'New',
      { title: 'Old', publishedAt: NOW - 30 * DAY_MS },
    ])
    expect(getTitles()).toEqual(['New'])
    expect(getTitles(ALL_ARTICLES)).toEqual(['New', 'Old'])
  })

  it('follows what the user does, also for old articles', () => {
    saveTestArticles(feed.feedId, [
      'New',
      { title: 'Old', publishedAt: NOW - 30 * DAY_MS },
    ])
    setRead(userId, getArticleId('New'), true)
    setRead(userId, getArticleId('Old'), false)
    expect(getTitles()).toEqual(['Old'])
  })

  it('is not changed by what someone else reads', () => {
    const other = createTestUser('Trixie')
    createTestFeed(other)
    saveTestArticles(feed.feedId, ['New'])
    setRead(other, getArticleId('New'), true)
    expect(getTitles()).toEqual(['New'])
    expect(getTitles(UNREAD, other)).toEqual([])
  })

  it('stays the same when the feed changes the article', () => {
    saveTestArticles(feed.feedId, ['New'])
    setRead(userId, getArticleId('New'), true)
    saveTestArticles(feed.feedId, [
      { title: 'New, corrected', guid: 'New', contentHtml: '<p>Better</p>' },
    ])
    expect(getTitles()).toEqual([])
    expect(getTitles(ALL_ARTICLES)).toEqual(['New, corrected'])
  })

  it('has the same number in the menu as in the list', () => {
    saveTestArticles(feed.feedId, ['A', 'B', 'C'])
    setRead(userId, getArticleId('B'), true)
    expect(getCounts(userId).categories[0].unreadCount).toBe(getTitles().length)
  })
})

describe('the order', () => {
  it('can start with the oldest', () => {
    saveTestArticles(feed.feedId, [
      { title: 'Second', publishedAt: NOW - HOUR_MS },
      { title: 'First', publishedAt: NOW - 2 * HOUR_MS },
    ])
    expect(getTitles()).toEqual(['Second', 'First'])
    expect(getTitles({ ...UNREAD, order: 'oldest' })).toEqual([
      'First',
      'Second',
    ])
  })

  it('does not let an article from the future stay at the top', () => {
    saveTestArticles(feed.feedId, [
      { title: 'Future', publishedAt: NOW + 365 * DAY_MS },
    ])
    expect(getArticlePage(userId, UNREAD).articles[0].sortAt).toBe(NOW)
  })

  it.each(['newest', 'oldest'] as const)(
    'gives every article once, page by page, %s first',
    order => {
      const count = ARTICLES_PER_PAGE * 2 + 5
      saveTestArticles(
        feed.feedId,
        Array.from({ length: count }, (_, index) => ({
          title: `Article ${index}`,
          publishedAt: NOW - Math.floor(index / 10) * HOUR_MS,
        }))
      )
      const ids: number[] = []
      let page = getArticlePage(userId, { ...UNREAD, order })
      ids.push(...page.articles.map(({ id }) => id))
      while (page.hasMore) {
        page = getArticlePage(userId, { ...UNREAD, order }, page.endCursor)
        ids.push(...page.articles.map(({ id }) => id))
      }
      expect(ids).toHaveLength(count)
      expect(new Set(ids).size).toBe(count)
    }
  )
})

describe('a paused feed', () => {
  it('keeps its articles and hides what comes in for others', () => {
    const other = createTestUser('Trixie')
    createTestFeed(other)
    saveTestArticles(feed.feedId, ['Before'])
    vi.setSystemTime(NOW + HOUR_MS)
    transaction(() => setSubscriptionPaused(userId, feed.subscriptionId, true))
    vi.setSystemTime(NOW + 2 * HOUR_MS)
    saveTestArticles(feed.feedId, ['During'])
    expect(getTitles()).toEqual(['Before'])
    expect(getTitles(UNREAD, other)).toEqual(['During', 'Before'])
  })
})

describe('saved articles', () => {
  it('stay when the feed is removed, but nothing else does', () => {
    saveTestArticles(feed.feedId, ['Kept', 'Gone'])
    setSaved(userId, getArticleId('Kept'), true)
    transaction(() => removeSubscription(userId, feed.subscriptionId))
    expect(getTitles({ ...ALL_ARTICLES, view: 'saved' })).toEqual(['Kept'])
    expect(getTitles(ALL_ARTICLES)).toEqual([])
    expect(getArticleId('Gone')).toBeNaN()
  })
})

describe('mark all as read', () => {
  it('leaves what came in later, unless it was in the list', () => {
    saveTestArticles(feed.feedId, ['Seen'])
    vi.setSystemTime(NOW + HOUR_MS)
    saveTestArticles(feed.feedId, ['Added to the end', 'Not seen'])
    readAll(userId, UNREAD, NOW, [getArticleId('Added to the end')])
    expect(getTitles()).toEqual(['Not seen'])
  })

  it('only reads what the list was about', () => {
    const second = createTestFeed(userId, 'https://example.org/feed')
    saveTestArticles(feed.feedId, ['Here'])
    saveTestArticles(second.feedId, ['There'])
    readAll(userId, { ...UNREAD, subscriptionId: feed.subscriptionId }, NOW, [])
    expect(getTitles()).toEqual(['There'])
  })

  it('can be undone without touching what was read before', () => {
    saveTestArticles(feed.feedId, ['Read before', 'Unread'])
    setRead(userId, getArticleId('Read before'), true)
    const { batch, count } = readAll(userId, UNREAD, NOW, [])
    expect(count).toBe(1)
    undoReadAll(userId, batch)
    expect(getTitles()).toEqual(['Unread'])
  })
})

it('finds what has come in since the list was loaded', () => {
  saveTestArticles(feed.feedId, ['First'])
  vi.setSystemTime(NOW + HOUR_MS)
  saveTestArticles(feed.feedId, [
    'First',
    { title: 'Older, but new here', publishedAt: NOW - DAY_MS },
  ])
  expect(getNewArticles(userId, UNREAD, NOW)).toEqual([
    { id: getArticleId('Older, but new here'), sortAt: NOW - DAY_MS },
  ])
})

describe('a list that the user goes back to', () => {
  const getListed = (query: ArticleQuery = UNREAD, user = userId) =>
    getListedArticles(
      user,
      query,
      ['One', 'Two'].map(title => getArticleId(title))
    ).map(({ title, isRead }) => ({ title, isRead }))

  it('keeps what has been read, but not what belongs somewhere else', () => {
    saveTestArticles(feed.feedId, ['One', 'Two'])
    setRead(userId, getArticleId('One'), true)
    expect(getListed()).toEqual([
      { title: 'One', isRead: true },
      { title: 'Two', isRead: false },
    ])
    expect(getListed({ ...UNREAD, category: 1 })).toEqual([])
    expect(getListed(UNREAD, createTestUser('Trixie'))).toEqual([])
  })

  it('keeps only what is saved when the feed is gone', () => {
    saveTestArticles(feed.feedId, ['One', 'Two'])
    setSaved(userId, getArticleId('One'), true)
    createTestFeed(createTestUser('Trixie'))
    transaction(() => removeSubscription(userId, feed.subscriptionId))
    expect(getListed()).toEqual([])
    expect(getListed({ ...ALL_ARTICLES, view: 'saved' })).toEqual([
      { title: 'One', isRead: true },
    ])
  })
})
