import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DAY_MS } from '@/constants/time'
import { getArticlePage } from '@/lib/db/articleLists'
import { setRead, setSaved } from '@/lib/db/articleStates'
import { countOldArticles, removeOldArticles } from '@/lib/db/cleanup'
import {
  ALL_ARTICLES,
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const NOW = Date.UTC(2026, 11, 26, 12)
const SETTINGS = { readDays: 30, unreadDays: 90 }

let userId = 0
let feedId = 0

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW })
  userId = createTestUser()
  feedId = createTestFeed(userId).feedId
  saveTestArticles(feedId, ['Read', 'Unread', 'Saved'])
  setRead(userId, getArticleId('Read'), true)
  setRead(userId, getArticleId('Saved'), true)
  setSaved(userId, getArticleId('Saved'), true)
})
afterEach(() => {
  vi.useRealTimers()
})

const cleanUpAfter = (days: number, settings = SETTINGS) => {
  vi.setSystemTime(NOW + days * DAY_MS)
  removeOldArticles(settings, 0)
  return getArticlePage(userId, ALL_ARTICLES)
    .articles.map(({ title }) => title)
    .sort()
}

it('removes read articles first, then the unread, and never the saved', () => {
  expect(cleanUpAfter(29)).toEqual(['Read', 'Saved', 'Unread'])
  expect(cleanUpAfter(31)).toEqual(['Saved', 'Unread'])
  expect(cleanUpAfter(91)).toEqual(['Saved'])
})

it('keeps what someone else has not read yet', () => {
  const other = createTestUser('Trixie')
  createTestFeed(other)
  setRead(other, getArticleId('Read'), false)
  expect(cleanUpAfter(31)).toContain('Read')
})

it.each([29, 31, 91])(
  'counts what the clean-up would remove after %i days',
  days => {
    vi.setSystemTime(NOW + days * DAY_MS)
    const count = countOldArticles(SETTINGS)
    expect(removeOldArticles(SETTINGS, 0)?.count ?? 0).toBe(count)
  }
)

it('does not bring a removed article back while the feed still has it', () => {
  cleanUpAfter(31)
  expect(saveTestArticles(feedId, ['Read', 'Brand new']).newArticles).toBe(1)
  expect(getArticleId('Read')).toBeNaN()
})
