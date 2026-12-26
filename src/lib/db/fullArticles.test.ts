import { beforeEach, expect, it } from 'vitest'
import { getArticleContents } from '@/lib/db/articleLists'
import { setRead } from '@/lib/db/articleStates'
import { getDb, transaction } from '@/lib/db/client'
import {
  getArticlesToFetch,
  saveFullArticle,
  saveFullArticleError,
} from '@/lib/db/fullArticles'
import { savePluginState } from '@/lib/db/plugins'
import {
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

let userId = 0
let feedId = 0

const turnOn = (user: number) =>
  getDb()
    .prepare('UPDATE subscriptions SET full_text = 1 WHERE user_id = ?')
    .run(user)
const getWaiting = () => getArticlesToFetch().map(({ title }) => title)
const getHtml = (user: number) => {
  const id = getArticleId('A')
  return getArticleContents(user, [id])[id].html
}

beforeEach(() => {
  userId = createTestUser()
  feedId = createTestFeed(userId).feedId
  saveTestArticles(feedId, ['A', 'B'])
  transaction(() =>
    savePluginState({ id: 'full-articles' }, { isEnabled: true })
  )
})

it('only fetches unread articles, from feeds that it is turned on for', () => {
  expect(getWaiting()).toEqual([])
  turnOn(userId)
  setRead(userId, getArticleId('B'), true)
  expect(getWaiting()).toEqual(['A'])
})

it('fetches an article once, and waits after an error', () => {
  turnOn(userId)
  saveFullArticle(getArticleId('A'), '<p>All of it</p>')
  saveFullArticleError(getArticleId('B'), 'timeout', Date.now() + 1000)
  expect(getWaiting()).toEqual([])
})

it('only shows the whole text to those who want it', () => {
  const other = createTestUser('Trixie')
  createTestFeed(other)
  turnOn(userId)
  saveFullArticle(getArticleId('A'), '<p>All of it</p>')
  expect(getHtml(userId)).toBe('<p>All of it</p>')
  expect(getHtml(other)).toBe('<p>Text</p>')
  transaction(() =>
    savePluginState({ id: 'full-articles' }, { isEnabled: false })
  )
  expect(getHtml(userId)).toBe('<p>Text</p>')
})

it('fetches again when the article gets another address', () => {
  turnOn(userId)
  saveFullArticle(getArticleId('A'), '<p>All of it</p>')
  saveTestArticles(feedId, [{ title: 'A', url: 'https://example.com/moved' }])
  expect(getWaiting()).toContain('A')
})
