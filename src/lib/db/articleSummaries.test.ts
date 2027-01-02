import { expect, it } from 'vitest'
import {
  getArticleToSummarize,
  getSavedSummary,
  getSummarySource,
  saveSummary,
} from '@/lib/db/articleSummaries'
import { getDb } from '@/lib/db/client'
import {
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const LONG = `<p>${'An egg. '.repeat(100)}</p>`

const addArticle = (user: number, contentHtml = LONG, url?: string) => {
  saveTestArticles(createTestFeed(user, url).feedId, [
    { title: 'Egg', contentHtml },
  ])
  return getArticleId('Egg')
}

it('is only for the one who asked, and for the same text and language', () => {
  const rex = createTestUser()
  const trixie = createTestUser('Trixie')
  const id = addArticle(rex)
  const article = getArticleToSummarize(rex, id)
  if (!article) {
    throw new Error('There is no article')
  }
  const source = getSummarySource('sv', article)
  saveSummary(rex, id, source, 'Ägg')
  expect(getSavedSummary(rex, id, source)).toBe('Ägg')
  expect(getSavedSummary(trixie, id, source)).toBeNull()
  expect(getSavedSummary(rex, id, getSummarySource('en', article))).toBeNull()
  expect(
    getSavedSummary(
      rex,
      id,
      getSummarySource('sv', { ...article, text: 'New' })
    )
  ).toBeNull()
})

it('is not for an article of someone else', () => {
  const id = addArticle(createTestUser())
  expect(getArticleToSummarize(createTestUser('Trixie'), id)).toBeNull()
})

it.each([
  ['short', '<p>Egg</p>', undefined],
  ['private', LONG, 'https://rex:egg@example.org/feed'],
  [null, LONG, undefined],
])('cannot be made: %s', (reason, html, url) => {
  const rex = createTestUser()
  const id = addArticle(rex, html, url)
  expect(getArticleToSummarize(rex, id)?.noSummary).toBe(reason)
})

it('is not saved when the article has been removed', () => {
  const rex = createTestUser()
  const id = addArticle(rex)
  getDb().prepare('DELETE FROM articles WHERE id = ?').run(id)
  saveSummary(rex, id, 'source', 'Egg')
  expect(getSavedSummary(rex, id, 'source')).toBeNull()
})
