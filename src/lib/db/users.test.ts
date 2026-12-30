import { afterEach, expect, it, vi } from 'vitest'
import { PASSWORD_LINK_LIFETIME_MS } from '@/constants/auth'
import { createPasswordLink } from '@/lib/db/passwordLinks'
import { changePasswordHash, getManagedUser } from '@/lib/db/users'
import { createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

afterEach(() => {
  vi.useRealTimers()
})

it('tells when an invited user has no link that works', () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  const id = createTestUser()
  createPasswordLink(id)
  expect(getManagedUser(id)?.needsNewLink).toBe(false)

  vi.setSystemTime(Date.now() + PASSWORD_LINK_LIFETIME_MS)
  expect(getManagedUser(id)?.needsNewLink).toBe(true)

  changePasswordHash(id, 'hash')
  expect(getManagedUser(id)?.needsNewLink).toBe(false)
})
