import { expect, it } from 'vitest'
import { transaction } from '@/lib/db/client'
import { addTarget, getTargets } from '@/lib/db/notificationTargets'
import { createSession, deleteSession, getUserDevices } from '@/lib/db/sessions'
import { createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

it('stops sending to a browser that is signed out, and only to that one', () => {
  const userId = createTestUser('Rex')
  const tokens = ['Phone', 'Computer'].map(name => {
    const token = createSession(userId, name)
    const [{ id }] = getUserDevices(userId, token)
    transaction(() =>
      addTarget(
        userId,
        { name, kind: 'device', url: 'https://example.com/push' },
        { appUrl: 'https://rss.example.com', locale: 'en' },
        false,
        id
      )
    )
    return token
  })
  deleteSession(tokens[0])
  expect(getTargets(userId).map(({ name }) => name)).toEqual(['Computer'])
})
