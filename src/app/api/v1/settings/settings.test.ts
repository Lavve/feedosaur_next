import { beforeEach, expect, it } from 'vitest'
import { GET, PATCH } from '@/app/api/v1/settings/route'
import { createApiKey } from '@/lib/db/apiKeys'
import { callApi } from '@/testing/callApi'
import { createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

let key = ''

const read = async () => (await callApi(GET, { key, params: {} })).body
const change = (body: object) => callApi(PATCH, { key, params: {}, body })

beforeEach(() => {
  key = createApiKey(createTestUser(), { name: 'Test', access: 'write' })
})

it('changes only what is sent', async () => {
  const before = await read()

  const { body } = await change({ playbackSpeed: 1.5, language: 'sv' })
  expect(body).toEqual({ ...before, playbackSpeed: 1.5, language: 'sv' })
  expect((await change({ language: null })).body.language).toBeNull()
})

it('changes nothing when one of the values is wrong', async () => {
  const before = await read()

  expect((await change({ font: null })).status).toBe(400)
  expect((await change({ playbackSpeed: 1.5, themeMode: 'x' })).status).toBe(
    400
  )
  expect((await change({ isAdmin: true })).status).toBe(400)
  expect(await read()).toEqual(before)
})
