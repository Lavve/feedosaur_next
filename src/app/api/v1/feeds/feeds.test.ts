import { NextRequest } from 'next/server'
import { beforeEach, expect, it, vi } from 'vitest'
import {
  PATCH as changeCategory,
  GET as getCategory,
} from '@/app/api/v1/categories/[id]/route'
import { POST as addCategory } from '@/app/api/v1/categories/route'
import { DELETE, GET, PATCH } from '@/app/api/v1/feeds/[id]/route'
import { POST as addFeed } from '@/app/api/v1/feeds/route'
import { GET as exportOpml } from '@/app/api/v1/opml/route'
import { API_MAX_FETCHES_PER_WINDOW, API_WINDOW_MS } from '@/constants/api'
import { createApiKey } from '@/lib/db/apiKeys'
import { getSubscribedFeed } from '@/lib/db/subscriptions'
import { discoverFeeds } from '@/lib/feeds/discoverFeeds'
import { FeedError } from '@/lib/feeds/errors'
import { refreshFeed } from '@/lib/feeds/refreshFeed'
import { callApi } from '@/testing/callApi'
import { createTestFeed, createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

vi.mock('@/lib/feeds/discoverFeeds')
vi.mock('@/lib/feeds/refreshFeed')
startWithEmptyDatabase()

const SECRET = 'https://rex:bone@example.com/feed'

let key = ''
let rex = 0
let bones = ''

const find = (...urls: string[]) =>
  vi.mocked(discoverFeeds).mockResolvedValue(
    urls.map(url => ({
      url,
      title: url,
      latestArticles: [],
      articleCount: 0,
    }))
  )

beforeEach(() => {
  rex = createTestUser()
  key = createApiKey(rex, { name: 'Test', access: 'write' })
  bones = String(createTestFeed(rex, SECRET, 'Bones').subscriptionId)
  vi.mocked(refreshFeed).mockResolvedValue({
    newArticles: 0,
    changedArticles: 0,
    unchanged: true,
  })
})

const change = (body: object, id = bones) =>
  callApi(PATCH, { key, params: { id }, body })

it('changes only what is sent', async () => {
  await change({ title: 'Mine', intervalMinutes: 60 })
  await change({ siteUrl: 'example.com/bones', isPaused: true })
  const { body } = await change({ title: null })

  expect(body).toMatchObject({
    title: SECRET,
    customTitle: null,
    siteUrl: 'https://example.com/bones',
    intervalMinutes: 60,
    isPaused: true,
    status: 'paused',
  })
  expect(body.categoryId).not.toBeNull()
  expect((await change({ categoryId: null })).body.categoryId).toBeNull()
})

it('neither shows nor loses the password in an address', async () => {
  const { body } = await callApi(GET, { key, params: { id: bones } })
  expect(body.url).toBe('https://example.com/feed')

  const file = await exportOpml(
    new NextRequest('https://example.com/api/v1/opml', {
      headers: { authorization: `Bearer ${key}` },
    }),
    { params: Promise.resolve({}) }
  )
  const opml = await file.text()
  expect(opml).toContain('xmlUrl="https://example.com/feed"')

  await change({ url: body.url, title: 'Mine' })
  expect(getSubscribedFeed(rex, Number(bones))?.url).toBe(SECRET)
  expect(discoverFeeds).not.toHaveBeenCalled()
})

it('only adds a feed when it is clear which one, and once', async () => {
  const add = (url: string) =>
    callApi(addFeed, { key, params: {}, body: { url } })

  find('https://example.com/a', 'https://example.com/b')
  expect((await add('example.com')).body.error.code).toBe('several_feeds')
  vi.mocked(discoverFeeds).mockRejectedValue(new FeedError('no_feed', 'None'))
  expect((await add('example.com')).body.error).toEqual({
    code: 'feed_failed',
    message: 'None',
  })
  find('https://example.com/a')
  expect((await add('example.com')).status).toBe(201)
  expect((await add('example.com')).body.error.code).toBe('already_exists')
})

it('does not let a key make the server ask others all the time', async () => {
  const add = () =>
    callApi(addFeed, { key, params: {}, body: { url: 'example.com' } })
  find()
  // The other tests have used some of this minute
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + API_WINDOW_MS)
  for (let count = 0; count < API_MAX_FETCHES_PER_WINDOW; count++) {
    expect((await add()).status).toBe(422)
  }

  expect((await add()).status).toBe(429)
  expect((await change({ title: 'Still works' })).status).toBe(200)
})

it('keeps feeds and categories of others apart', async () => {
  const { categoryId } = (await change({ title: 'Mine' })).body
  const params = { id: String(categoryId) }
  const trixie = createTestUser('Trixie')
  const hers = createTestFeed(trixie, 'https://example.com/hers')
  key = createApiKey(trixie, { name: 'Hers', access: 'write' })

  expect((await change({ title: 'Stolen' })).status).toBe(404)
  expect((await callApi(getCategory, { key, params })).status).toBe(404)
  expect((await callApi(DELETE, { key, params: { id: bones } })).status).toBe(
    404
  )
  const other = String(hers.subscriptionId)
  expect((await change({ categoryId }, other)).status).toBe(400)
  const body = { name: 'Skulls', feedIds: [Number(bones)] }
  expect((await callApi(addCategory, { key, params: {}, body })).status).toBe(
    400
  )
  expect(getSubscribedFeed(rex, Number(bones))).not.toBeNull()
})

it('keeps the feeds of a category unless others are sent', async () => {
  const added = await callApi(addCategory, {
    key,
    params: {},
    body: { name: 'Skulls', color: 'teal', feedIds: [Number(bones)] },
  })
  expect(added.status).toBe(201)
  const params = { id: String(added.body.id) }
  const send = (body: object) => callApi(changeCategory, { key, params, body })

  expect((await send({ name: 'Teeth' })).body).toMatchObject({
    name: 'Teeth',
    color: 'teal',
    feedIds: [Number(bones)],
  })
  expect((await send({ name: 'bones' })).body.error.code).toBe('already_exists')
  expect((await send({ feedIds: [], color: null })).body).toMatchObject({
    color: null,
    feedIds: [],
  })
})
