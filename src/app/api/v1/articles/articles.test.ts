import { NextRequest } from 'next/server'
import { beforeEach, expect, it } from 'vitest'
import { GET as getArticle } from '@/app/api/v1/articles/[id]/route'
import { GET as getIds } from '@/app/api/v1/articles/ids/route'
import { POST as readAll } from '@/app/api/v1/articles/read-all/route'
import { GET as getArticles, PATCH } from '@/app/api/v1/articles/route'
import { POST as undo } from '@/app/api/v1/articles/undo-read-all/route'
import { createApiKey } from '@/lib/db/apiKeys'
import { transaction } from '@/lib/db/client'
import { removeSubscription } from '@/lib/db/subscriptions'
import {
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const HOUR = 3_600_000

let key = ''
let rex = 0
let bones = 0

type Route<P> = (
  request: NextRequest,
  context: { params: Promise<P> }
) => Promise<Response>

const callWith = async <P>(
  route: Route<P>,
  params: P,
  query = '',
  body?: object
) => {
  const response = await route(
    new NextRequest(`https://example.com/api/v1${query}`, {
      method: body ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${key}` },
      body: body && JSON.stringify(body),
    }),
    { params: Promise.resolve(params) }
  )
  const text = await response.text()
  return { status: response.status, body: text ? JSON.parse(text) : null }
}

const call = (route: Route<Record<string, never>>, query = '', body?: object) =>
  callWith(route, {}, query, body)

const getTitles = (body: { articles: { title: string }[] }) =>
  body.articles.map(({ title }) => title)

beforeEach(() => {
  rex = createTestUser()
  key = createApiKey(rex, { name: 'Test', access: 'write' })
  const feed = createTestFeed(rex)
  bones = feed.subscriptionId
  saveTestArticles(
    feed.feedId,
    ['One', 'Two', 'Three', 'Four', 'Five'].map((title, index) => ({
      title,
      publishedAt: Date.now() - (index + 1) * HOUR,
    }))
  )
  const other = createTestFeed(rex, 'https://example.com/other')
  saveTestArticles(other.feedId, ['Elsewhere'])
})

it('gives every article once, page by page', async () => {
  const titles: string[] = []
  let cursor = ''
  do {
    const { body } = await call(
      getArticles,
      `?limit=2&feedId=${bones}${cursor && `&cursor=${cursor}`}`
    )
    titles.push(...getTitles(body))
    cursor = body.nextCursor
  } while (cursor)

  expect(titles).toEqual(['One', 'Two', 'Three', 'Four', 'Five'])
})

it('refuses what it does not understand instead of taking everything', async () => {
  for (const body of [
    { feedid: bones },
    { feedId: null },
    { feedId: 'bones' },
    { feedId: bones, categoryId: 'none' },
    { before: 'yesterday' },
    { view: 'saved' },
  ]) {
    expect((await call(readAll, '', body)).body.error.code).toBe(
      'invalid_request'
    )
  }
  for (const query of [
    '?feed=1',
    '?view=read',
    '?limit=1000',
    '?cursor=x',
    '?view=saved&feedId=1',
    '?search=bones&feedId=1',
    '?ids=1,x',
  ]) {
    expect((await call(getArticles, query)).status).toBe(400)
  }

  expect((await call(getIds)).body.ids).toHaveLength(6)
})

it('marks a feed as read, and undoes it', async () => {
  const { body } = await call(readAll, '', { feedId: bones })
  expect(body.count).toBe(5)
  expect(getTitles((await call(getArticles)).body)).toEqual(['Elsewhere'])

  await call(undo, '', { batch: body.batch })
  expect((await call(getIds)).body.ids).toHaveLength(6)

  const before = new Date(Date.now() - HOUR).toISOString()
  expect((await call(readAll, '', { before })).body.count).toBe(0)
})

it('keeps the articles of others apart', async () => {
  const id = getArticleId('One')
  await call(PATCH, '', { ids: [id], isSaved: true })
  key = createApiKey(createTestUser('Trixie'), {
    name: 'Hers',
    access: 'write',
  })

  expect((await callWith(getArticle, { id: String(id) })).status).toBe(404)
  expect((await call(getArticles, `?ids=${id}`)).body.articles).toEqual([])
  expect((await call(PATCH, '', { ids: [id], isRead: true })).body.count).toBe(
    0
  )
  expect((await call(getIds, '?view=saved')).body.ids).toEqual([])
})

it('still gives a saved article when its feed has been removed', async () => {
  const id = getArticleId('Two')
  await call(PATCH, '', { ids: [id], isSaved: true })
  transaction(() => removeSubscription(rex, bones))

  const { body } = await callWith(getArticle, { id: String(id) })
  expect(body).toMatchObject({
    title: 'Two',
    isSaved: true,
    feed: { id: null },
    categoryId: null,
    content: { html: '<p>Text</p>', attachments: [] },
  })
  expect((await call(getIds, '?view=saved')).body.ids).toEqual([id])
})
