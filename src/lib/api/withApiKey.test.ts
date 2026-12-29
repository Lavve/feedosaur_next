import { NextRequest } from 'next/server'
import { afterEach, expect, it, vi } from 'vitest'
import {
  API_MAX_BODY_BYTES,
  API_MAX_PER_WINDOW,
  API_WINDOW_MS,
} from '@/constants/api'
import { readBody, readQuery } from '@/lib/api/apiInput'
import { withApiKey } from '@/lib/api/withApiKey'
import { createApiKey, deleteApiKey, getApiKeys } from '@/lib/db/apiKeys'
import { transaction } from '@/lib/db/client'
import { saveFeatures } from '@/lib/db/features'
import { changeUserAccess } from '@/lib/db/users'
import { createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()
afterEach(() => {
  vi.useRealTimers()
})

const answer = withApiKey((_request, { user }) =>
  Response.json({ name: user.name })
)

const send = (headers: HeadersInit, method = 'GET') =>
  answer(
    new NextRequest('https://example.com/api/v1/me', { method, headers }),
    {
      params: Promise.resolve({}),
    }
  )

const withKey = (key: string) => ({ authorization: `Bearer ${key}` })

it('lets a key in as its user, until it is removed', async () => {
  const [rex, trixie] = ['Rex', 'Trixie'].map(createTestUser)
  const key = createApiKey(rex, { name: 'Home', access: 'read' })
  const [{ id }] = getApiKeys(rex)

  expect(await (await send(withKey(key))).json()).toEqual({ name: 'Rex' })
  expect((await send({})).status).toBe(401)
  expect((await send(withKey(`${key}x`))).status).toBe(401)
  expect((await send({ cookie: `feedosaur_session=${key}` })).status).toBe(401)

  deleteApiKey(trixie, id)
  expect((await send(withKey(key))).status).toBe(200)
  deleteApiKey(rex, id)
  expect((await send(withKey(key))).status).toBe(401)
})

it('stops the key of a disabled user', async () => {
  const rex = createTestUser()
  const key = createApiKey(rex, { name: 'Home', access: 'write' })
  transaction(() => changeUserAccess(rex, { role: 'user', isDisabled: true }))

  expect((await send(withKey(key))).status).toBe(401)
})

it('stops every key while the API is turned off', async () => {
  const key = createApiKey(createTestUser(), { name: 'Home', access: 'write' })
  transaction(() => saveFeatures({ api: false }))
  const response = await send(withKey(key))

  expect(response.status).toBe(403)
  expect((await response.json()).error.code).toBe('api_disabled')
  transaction(() => saveFeatures({ api: true }))
  expect((await send(withKey(key))).status).toBe(200)
})

it('only lets a key that may write change something', async () => {
  const rex = createTestUser()
  const reader = createApiKey(rex, { name: 'Reader', access: 'read' })
  const writer = createApiKey(rex, { name: 'Writer', access: 'write' })

  const refused = await send(withKey(reader), 'POST')
  expect(refused.status).toBe(403)
  expect((await refused.json()).error.code).toBe('read_only_key')
  expect((await send(withKey(writer), 'POST')).status).toBe(200)
})

it('makes a key that asks too often wait, but not the others', async () => {
  vi.useFakeTimers()
  const rex = createTestUser()
  const busy = createApiKey(rex, { name: 'Busy', access: 'read' })
  const calm = createApiKey(rex, { name: 'Calm', access: 'read' })
  for (let count = 0; count < API_MAX_PER_WINDOW; count++) {
    await send(withKey(busy))
  }

  const refused = await send(withKey(busy))
  expect(refused.status).toBe(429)
  expect(refused.headers.get('retry-after')).toBe('60')
  expect((await send(withKey(calm))).status).toBe(200)
  vi.advanceTimersByTime(API_WINDOW_MS)
  expect((await send(withKey(busy))).status).toBe(200)
})

it('refuses a body that is too large, also when its length is not told', async () => {
  const key = createApiKey(createTestUser(), { name: 'Home', access: 'write' })
  const read = withApiKey(async request =>
    Response.json(await readBody(request, ['name']))
  )
  const sendBody = (body: string) =>
    read(
      new NextRequest('https://example.com/api/v1/me', {
        method: 'POST',
        headers: withKey(key),
        body: new Blob([body]).stream(),
        duplex: 'half',
      }),
      { params: Promise.resolve({}) }
    )

  expect(await (await sendBody('{"name":"Rex"}')).json()).toEqual({
    name: 'Rex',
  })
  const large = JSON.stringify({ name: 'x'.repeat(API_MAX_BODY_BYTES) })
  expect((await sendBody(large)).status).toBe(400)
})

it('refuses a parameter that is sent twice', async () => {
  const key = createApiKey(createTestUser(), { name: 'Home', access: 'read' })
  const read = withApiKey(request =>
    Response.json(readQuery(request, ['feedId']))
  )
  const url = 'https://example.com/api/v1/articles?feedId=1&feedId=2'
  const request = new NextRequest(url, { headers: withKey(key) })

  expect((await read(request, { params: Promise.resolve({}) })).status).toBe(
    400
  )
})
