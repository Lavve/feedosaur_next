import { beforeEach, describe, expect, it } from 'vitest'
import { getArticlePage } from '@/lib/db/articleLists'
import { setRead } from '@/lib/db/articleStates'
import { getDb, transaction } from '@/lib/db/client'
import {
  createFilter,
  deleteFilter,
  getFilter,
  setFilterEnabled,
} from '@/lib/db/filters'
import {
  ALL_ARTICLES,
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
  UNREAD,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'
import type { FilterDraft } from '@/types/filters'

startWithEmptyDatabase()

let userId = 0
let feedId = 0

beforeEach(() => {
  userId = createTestUser()
  feedId = createTestFeed(userId).feedId
})

const addFilter = (changes: Partial<FilterDraft> = {}, user = userId) => {
  transaction(() =>
    createFilter(user, {
      subscriptionId: null,
      categoryId: null,
      match: 'any',
      conditions: [{ field: 'title', op: 'contains', value: 'advert' }],
      action: 'hide',
      notifies: false,
      name: '',
      templateIds: [],
      ...changes,
    })
  )
  return Number(getDb().prepare('SELECT MAX(id) AS id FROM filters').get()?.id)
}
const getTitles = (query = UNREAD, user = userId) =>
  getArticlePage(user, query)
    .articles.map(({ title }) => title)
    .sort()

describe('a filter that hides', () => {
  it('works on what is there and on what comes later', () => {
    saveTestArticles(feedId, ['Advert 1', 'News 1'])
    addFilter()
    saveTestArticles(feedId, ['Advert 2', 'News 2'])
    expect(getTitles(ALL_ARTICLES)).toEqual(['News 1', 'News 2'])
  })

  it('shows the articles again when it is turned off or removed', () => {
    saveTestArticles(feedId, ['Advert 1'])
    const id = addFilter()
    const setEnabled = (isEnabled: boolean) => {
      const filter = getFilter(userId, id)
      if (filter) {
        transaction(() => setFilterEnabled(userId, filter, isEnabled))
      }
    }
    setEnabled(false)
    expect(getTitles()).toEqual(['Advert 1'])
    setEnabled(true)
    expect(getTitles()).toEqual([])
    transaction(() => deleteFilter(userId, id))
    expect(getTitles()).toEqual(['Advert 1'])
  })

  it('looks again when the feed changes the article', () => {
    saveTestArticles(feedId, [{ title: 'News', guid: '1' }])
    addFilter()
    saveTestArticles(feedId, [{ title: 'Advert', guid: '1' }])
    expect(getTitles(ALL_ARTICLES)).toEqual([])
  })

  it('is only for the one who made it', () => {
    const other = createTestUser('Trixie')
    createTestFeed(other)
    addFilter()
    saveTestArticles(feedId, ['Advert'])
    expect(getTitles()).toEqual([])
    expect(getTitles(UNREAD, other)).toEqual(['Advert'])
  })

  it('can be for one feed', () => {
    const second = createTestFeed(userId, 'https://example.org/feed')
    addFilter({ subscriptionId: second.subscriptionId })
    saveTestArticles(feedId, ['Advert here'])
    saveTestArticles(second.feedId, ['Advert there'])
    expect(getTitles()).toEqual(['Advert here'])
  })
})

describe('a filter that marks as read', () => {
  it('gives way to what the user has chosen', () => {
    saveTestArticles(feedId, ['Advert'])
    addFilter({ action: 'mark_read' })
    expect(getTitles()).toEqual([])
    expect(getTitles(ALL_ARTICLES)).toEqual(['Advert'])
    setRead(userId, getArticleId('Advert'), false)
    expect(getTitles()).toEqual(['Advert'])
  })
})

it('saves articles', () => {
  addFilter({ action: 'save' })
  saveTestArticles(feedId, ['Advert', 'News'])
  expect(getTitles({ ...ALL_ARTICLES, view: 'saved' })).toEqual(['Advert'])
})
