import { beforeEach, expect, it, vi } from 'vitest'
import { DELETE, GET, PATCH } from '@/app/api/v1/filters/[id]/route'
import { POST as addFilter } from '@/app/api/v1/filters/route'
import { API_MAX_SCANS_PER_WINDOW, API_WINDOW_MS } from '@/constants/api'
import { createApiKey } from '@/lib/db/apiKeys'
import { getArticlePage } from '@/lib/db/articleLists'
import { getDb, transaction } from '@/lib/db/client'
import { createFilter, getFilter } from '@/lib/db/filters'
import { getTemplates } from '@/lib/db/notificationTemplates'
import { callApi } from '@/testing/callApi'
import {
  ALL_ARTICLES,
  createTestFeed,
  createTestUser,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const ABOUT_ADVERTS = [{ field: 'title', op: 'contains', value: 'advert' }]

let key = ''
let rex = 0
let feedId = 0
let categoryId = 0
let now = Date.now()

const add = async (body: object) =>
  callApi(addFilter, { key, params: {}, body })

const change = (id: number, body: object) =>
  callApi(PATCH, { key, params: { id: String(id) }, body })

const countSaved = () =>
  getArticlePage(rex, { ...ALL_ARTICLES, view: 'saved' }).articles.length

beforeEach(() => {
  now += API_WINDOW_MS
  vi.spyOn(Date, 'now').mockReturnValue(now)
  rex = createTestUser()
  key = createApiKey(rex, { name: 'Test', access: 'write' })
  const feed = createTestFeed(rex, 'https://example.com/feed', 'Bones')
  feedId = feed.subscriptionId
  categoryId = Number(getDb().prepare('SELECT id FROM categories').get()?.id)
  saveTestArticles(feed.feedId, ['An advert', 'A skull'])
})

it('uses a new filter at once', async () => {
  const { status, body } = await add({ conditions: ABOUT_ADVERTS, feedId })

  expect(status).toBe(201)
  expect(body).toMatchObject({ feedId, action: 'hide', matchCount: 1 })
  expect(getArticlePage(rex, ALL_ARTICLES).articles).toHaveLength(1)
})

it('takes one value or several, and answers with both', async () => {
  const { body } = await add({ conditions: ABOUT_ADVERTS })
  expect(body.conditions).toEqual([{ ...ABOUT_ADVERTS[0], values: ['advert'] }])

  const values = ['advert', 'skull']
  const changed = await change(body.id, {
    conditions: [{ ...body.conditions[0], values }],
  })
  expect(changed.body).toMatchObject({ matchCount: 2 })
  expect(changed.body.conditions[0].values).toEqual(values)
  const wrong = { field: 'title', op: 'contains', values: [] }
  expect((await add({ conditions: [wrong] })).status).toBe(400)
})

it('does nothing with a filter that is off until it is turned on', async () => {
  const { id } = (await add({ conditions: ABOUT_ADVERTS })).body
  await change(id, { isEnabled: false })

  const { body } = await change(id, { action: 'save' })
  expect(body).toMatchObject({ action: 'save', isEnabled: false })
  expect(countSaved()).toBe(0)
  await change(id, { isEnabled: true })
  expect(countSaved()).toBe(1)
})

it('moves a filter from a feed to a category, or to all feeds', async () => {
  const { id } = (await add({ conditions: ABOUT_ADVERTS, feedId })).body

  expect((await change(id, { categoryId })).body).toMatchObject({
    feedId: null,
    categoryId,
  })
  expect((await change(id, { match: 'any' })).body.categoryId).toBe(categoryId)
  expect((await change(id, { categoryId: null })).body).toMatchObject({
    feedId: null,
    categoryId: null,
  })
  expect((await change(id, { feedId, categoryId })).status).toBe(400)
})

it('keeps the notifications that were chosen in the app', async () => {
  const [template] = getTemplates(rex)
  const templateIds = [template.id]
  const { id } = transaction(() =>
    createFilter(rex, {
      subscriptionId: null,
      categoryId: null,
      match: 'all',
      conditions: [{ field: 'title', op: 'word', values: ['skull'] }],
      action: 'none',
      notifies: true,
      name: 'Skulls',
      templateIds,
    })
  )

  expect((await change(id, { match: 'any' })).body.notifies).toBe(true)
  expect(getFilter(rex, id)).toMatchObject({ name: 'Skulls', templateIds })
  expect(
    (await add({ conditions: ABOUT_ADVERTS, action: 'none' })).status
  ).toBe(400)
})

it('limits how often all articles are gone through', async () => {
  const { id } = (await add({ conditions: ABOUT_ADVERTS })).body
  for (let count = 1; count < API_MAX_SCANS_PER_WINDOW; count++) {
    await change(id, { conditions: ABOUT_ADVERTS })
  }

  expect((await change(id, { match: 'any' })).status).toBe(429)
  expect((await change(id, { isEnabled: false })).status).toBe(200)
})

it('keeps the filters and places of others apart', async () => {
  const { id } = (await add({ conditions: ABOUT_ADVERTS })).body
  key = createApiKey(createTestUser('Trixie'), {
    name: 'Hers',
    access: 'write',
  })
  const params = { id: String(id) }

  expect((await callApi(GET, { key, params })).status).toBe(404)
  expect((await change(id, { isEnabled: false })).status).toBe(404)
  expect((await callApi(DELETE, { key, params })).status).toBe(404)
  expect((await add({ conditions: ABOUT_ADVERTS, feedId })).status).toBe(400)
  expect((await add({ conditions: ABOUT_ADVERTS, categoryId })).status).toBe(
    400
  )
  expect(getFilter(rex, id)?.isEnabled).toBe(true)
})
