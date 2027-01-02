import { beforeEach, expect, it } from 'vitest'
import { SEARCH_HITS } from '@/constants/articles'
import { findArticles, getArticlePage } from '@/lib/db/articleLists'
import { indexWaitingArticles } from '@/lib/db/articleSearch'
import { setRead, setSaved } from '@/lib/db/articleStates'
import { getDb, transaction } from '@/lib/db/client'
import { saveFullArticle } from '@/lib/db/fullArticles'
import { removeSubscription } from '@/lib/db/subscriptions'
import {
  ALL_ARTICLES,
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

let userId = 0
let feed: ReturnType<typeof createTestFeed>

const find = (search: string, user = userId) => {
  indexWaitingArticles(100)
  return getArticlePage(user, { ...ALL_ARTICLES, view: 'search', search })
    .articles.map(({ title }) => title)
    .sort()
}

beforeEach(() => {
  userId = createTestUser()
  feed = createTestFeed(userId)
})

it('finds parts of words, in titles and texts, whatever the case', () => {
  saveTestArticles(feed.feedId, [
    { title: 'Elbilen', contentHtml: null },
    { title: 'B', contentHtml: '<p>En <b>ÄLG</b>stig</p>' },
  ])
  expect(find('BIL')).toEqual(['Elbilen'])
  expect(find('älgstig')).toEqual(['B'])
})

it('finds short words, but only whole ones', () => {
  saveTestArticles(feed.feedId, ['TV: a guide', 'On (tv)', 'Två spel'])
  expect(find('tv')).toEqual(['On (tv)', 'TV: a guide'])
})

it.each([
  ['東京都に住んでいます', ['東京', '京', '住んで', '"東京都"'], '京東'],
  ['我喜欢在东京吃寿司', ['东京', '吃', '寿司 东京'], '京东'],
  ['서울에서 삽니다', ['서울', '에서'], '울서'],
  ['ฉันรักประเทศไทย', ['ไทย', 'รัก', 'ประเทศ'], 'ยท'],
  ['新しいiPhone15が発売', ['iphone', 'phone15が', '発売'], '売発'],
])('finds words of any length in %s', (title, searches, wrong) => {
  saveTestArticles(feed.feedId, [title, 'Egg'])
  for (const search of searches) {
    expect(find(search)).toEqual([title])
  }
  expect(find(wrong)).toEqual([])
})

it('needs all words in any order, or side by side within quotes', () => {
  saveTestArticles(feed.feedId, ['Good, old news', 'Good news!', 'News'])
  expect(find('news good')).toEqual(['Good news!', 'Good, old news'])
  expect(find('"good news"')).toEqual(['Good news!'])
})

it('takes everything as text, and not as commands for the database', () => {
  saveTestArticles(feed.feedId, ['Eggs and nests'])
  for (const search of ['eggs"', 'title:eggs', 'eggs*', "'eggs'", '^eggs)']) {
    expect(() => find(search)).not.toThrow()
  }
  expect(find('eggs"')).toEqual(['Eggs and nests'])
  expect(find('eggs OR moss')).toEqual([])
})

it('only finds what the user may see', () => {
  const other = createTestUser('Trixie')
  saveTestArticles(feed.feedId, ['Fern one', 'Fern two'])
  setRead(userId, getArticleId('Fern one'), true)
  expect(find('fern')).toEqual(['Fern one', 'Fern two'])
  expect(find('fern', other)).toEqual([])
})

it('still finds what is saved after an unsubscribe', () => {
  saveTestArticles(feed.feedId, ['Fern one', 'Fern two'])
  setSaved(userId, getArticleId('Fern one'), true)
  transaction(() => removeSubscription(userId, feed.subscriptionId))
  expect(find('fern')).toEqual(['Fern one'])
})

it('follows an article when it changes and when it is removed', () => {
  const save = (contentHtml: string) =>
    saveTestArticles(feed.feedId, [{ title: 'A', contentHtml }])
  save('<p>fern</p>')
  expect(find('fern')).toEqual(['A'])
  save('<p>moss</p>')
  expect(find('fern')).toEqual([])
  expect(find('moss')).toEqual(['A'])
  saveFullArticle(getArticleId('A'), '<p>moss and swamp</p>')
  expect(find('swamp')).toEqual(['A'])
  getDb().exec('DELETE FROM articles')
  const { count } =
    getDb().prepare('SELECT COUNT(*) AS count FROM article_search').get() ?? {}
  expect(count).toBe(0)
})

it('can remove an article that is still waiting', () => {
  saveTestArticles(feed.feedId, ['A', 'B'])
  getDb().exec("DELETE FROM articles WHERE title = 'A'")
  expect(indexWaitingArticles(100)).toBe(1)
  expect(indexWaitingArticles(100)).toBe(0)
})

it('counts all matches that the user may see, but only gives the first', () => {
  saveTestArticles(
    feed.feedId,
    Array.from({ length: SEARCH_HITS + 2 }, (_, index) => `Egg ${index}`)
  )
  indexWaitingArticles(100)
  const { articles, count } = findArticles(userId, 'egg')
  expect(articles).toHaveLength(SEARCH_HITS)
  expect(count).toBe(SEARCH_HITS + 2)
  expect(findArticles(createTestUser('Tess'), 'egg').count).toBe(0)
})
