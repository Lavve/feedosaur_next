import { expect, it } from 'vitest'
import { setSaved } from '@/lib/db/articleStates'
import { createOfflineArticles } from '@/lib/offline/createOfflineArticles'
import {
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

it('sends the text of what the user has saved, and only once', () => {
  const userId = createTestUser()
  const otherId = createTestUser('Other')
  const { feedId } = createTestFeed(userId)
  createTestFeed(otherId)
  saveTestArticles(feedId, [
    {
      title: 'Mine',
      contentHtml:
        '<p>Text</p><p><a href="https://example.com"><img src="https://example.com/a.jpg"></a></p>',
    },
    'Not saved',
    'Saved by another user',
  ])
  const id = getArticleId('Mine')
  setSaved(userId, id, true)
  setSaved(otherId, getArticleId('Saved by another user'), true)

  const first = createOfflineArticles(userId, {})
  expect(first.ids).toEqual([id])
  expect(first.articles).toMatchObject([
    { id, title: 'Mine', html: '<p>Text</p>', hasMedia: true },
  ])

  const known = { [id]: first.articles[0].version }
  expect(createOfflineArticles(userId, known)).toEqual({
    ids: [id],
    articles: [],
  })

  setSaved(userId, id, false)
  expect(createOfflineArticles(userId, known).ids).toEqual([])
})
