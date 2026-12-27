import { beforeEach, expect, it } from 'vitest'
import { indexWaitingArticles } from '@/lib/db/articleSearch'
import { getDb } from '@/lib/db/client'
import { saveFullArticle } from '@/lib/db/fullArticles'
import {
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

let feedId = 0

const find = (text: string) => {
  indexWaitingArticles(100)
  return getDb()
    .prepare(
      `SELECT a.title FROM article_search s
       LEFT JOIN articles a ON a.id = s.rowid
       WHERE article_search MATCH ? ORDER BY a.title`
    )
    .all(`"${text}"`)
    .map(row => row.title)
}

beforeEach(() => {
  feedId = createTestFeed(createTestUser()).feedId
})

it('finds parts of words, in titles and texts, whatever the case', () => {
  saveTestArticles(feedId, [
    { title: 'Elbilen', contentHtml: null },
    { title: 'B', contentHtml: '<p>En <b>ÄLG</b>stig</p>' },
  ])
  expect(find('BIL')).toEqual(['Elbilen'])
  expect(find('älgstig')).toEqual(['B'])
})

it('follows an article when it changes and when it is removed', () => {
  saveTestArticles(feedId, [{ title: 'A', contentHtml: '<p>fern</p>' }])
  expect(find('fern')).toEqual(['A'])
  saveTestArticles(feedId, [{ title: 'A', contentHtml: '<p>moss</p>' }])
  expect(find('fern')).toEqual([])
  expect(find('moss')).toEqual(['A'])
  saveFullArticle(getArticleId('A'), '<p>moss and swamp</p>')
  expect(find('swamp')).toEqual(['A'])
  getDb().exec('DELETE FROM articles')
  expect(find('swamp')).toEqual([])
})

it('can remove an article that is still waiting', () => {
  saveTestArticles(feedId, ['A', 'B'])
  getDb().exec("DELETE FROM articles WHERE title = 'A'")
  expect(indexWaitingArticles(100)).toBe(1)
  expect(indexWaitingArticles(100)).toBe(0)
})
