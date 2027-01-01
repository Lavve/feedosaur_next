import { beforeEach, describe, expect, it } from 'vitest'
import { getArticlePage } from '@/lib/db/articleLists'
import { setRead } from '@/lib/db/articleStates'
import { getCategoryId } from '@/lib/db/categories'
import { getDb, transaction } from '@/lib/db/client'
import {
  createFilter,
  deleteFilter,
  getFilter,
  getPlaceFilters,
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
      conditions: [{ field: 'title', op: 'contains', values: ['advert'] }],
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

  it('has a list of its matches, which only its user can see', () => {
    saveTestArticles(feedId, ['Advert 1', 'News 1'])
    const query = {
      ...ALL_ARTICLES,
      view: 'filter' as const,
      filterId: addFilter(),
    }
    expect(getTitles(query)).toEqual(['Advert 1'])
    const other = createTestUser('Other')
    createTestFeed(other)
    expect(getTitles(ALL_ARTICLES, other)).toEqual(['Advert 1', 'News 1'])
    expect(getTitles(query, other)).toEqual([])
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

it('knows filters from before a condition could have several words', () => {
  const id = addFilter()
  getDb()
    .prepare('UPDATE filters SET conditions = ? WHERE id = ?')
    .run('[{"field":"title","op":"contains","value":"advert"}]', id)
  expect(getFilter(userId, id)?.conditions).toEqual([
    { field: 'title', op: 'contains', values: ['advert'] },
  ])
  saveTestArticles(feedId, ['Advert', 'News'])
  expect(getTitles()).toEqual(['News'])
})

describe('the filters of a place', () => {
  const getIds = (place: 'feed' | 'category', id: number, user = userId) =>
    getPlaceFilters(user, place, id).map(filter => filter.id)

  it('are its own, those of its category and those for all feeds', () => {
    const news = createTestFeed(userId, 'https://example.org/a', 'News')
    const other = createTestFeed(userId, 'https://example.org/b', 'Other')
    const newsId = getCategoryId(userId, 'News')
    const forFeed = addFilter({ subscriptionId: news.subscriptionId })
    const forCategory = addFilter({ categoryId: newsId })
    const forAll = addFilter()
    addFilter({ subscriptionId: other.subscriptionId })
    addFilter({ categoryId: getCategoryId(userId, 'Other') })
    expect(getIds('feed', news.subscriptionId)).toEqual([
      forFeed,
      forCategory,
      forAll,
    ])
    expect(getIds('category', Number(newsId))).toEqual([forCategory, forAll])
  })

  it('are never those of someone else', () => {
    const feed = createTestFeed(userId, 'https://example.org/a', 'News')
    addFilter({ subscriptionId: feed.subscriptionId })
    addFilter()
    const other = createTestUser('Other')
    expect(getIds('feed', feed.subscriptionId, other)).toEqual([])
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
