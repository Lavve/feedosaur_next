import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { LOGIN_CHALLENGE_LIFETIME_MS } from '@/constants/auth'
import { encodeBase32 } from '@/lib/auth/base32'
import { transaction } from '@/lib/db/client'
import {
  createLoginChallenge,
  getLoginChallengeUser,
} from '@/lib/db/loginChallenges'
import {
  getTwoStepStatus,
  replaceRecoveryCodes,
  takeLoginCode,
  turnOnTwoStepLogin,
} from '@/lib/db/twoStepLogin'
import { changePasswordHash, changeUserAccess } from '@/lib/db/users'
import { createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

// From RFC 6238: the code is right at 59 seconds, which is step 1
const SECRET = encodeBase32(Buffer.from('12345678901234567890'))
const CODE = '287082'

startWithEmptyDatabase()

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(59_000)
})
afterEach(() => {
  vi.useRealTimers()
})

const turnOn = (userId: number, step = 0) =>
  transaction(() => turnOnTwoStepLogin(userId, SECRET, step)) ?? []

it('accepts a code from the app once', () => {
  const id = createTestUser()
  turnOn(id)
  expect(takeLoginCode(id, '287 082')).toBe(true)
  expect(takeLoginCode(id, CODE)).toBe(false)
})

it('does not accept the code that it was turned on with', () => {
  const id = createTestUser()
  turnOn(id, 1)
  expect(takeLoginCode(id, CODE)).toBe(false)
})

it('accepts a recovery code once, and only from its user', () => {
  const id = createTestUser()
  const other = createTestUser('Other')
  const [code] = turnOn(id)
  turnOn(other)
  expect(takeLoginCode(other, code)).toBe(false)
  expect(takeLoginCode(id, code.toLowerCase())).toBe(true)
  expect(takeLoginCode(id, code)).toBe(false)
  expect(getTwoStepStatus(id)?.codesLeft).toBe(9)
})

it('stops old recovery codes when there are new ones', () => {
  const id = createTestUser()
  const [old] = turnOn(id)
  const [code] = transaction(() => replaceRecoveryCodes(id))
  expect(takeLoginCode(id, old)).toBe(false)
  expect(takeLoginCode(id, code)).toBe(true)
})

it('keeps the secret when it is turned on again', () => {
  const id = createTestUser()
  const [code] = turnOn(id)
  expect(turnOn(id)).toEqual([])
  expect(takeLoginCode(id, code)).toBe(true)
})

it('forgets a password after a while, or when the user is turned off', () => {
  const id = createTestUser()
  const token = createLoginChallenge(id)
  expect(getLoginChallengeUser(token)?.id).toBe(id)

  transaction(() => changeUserAccess(id, { role: 'user', isDisabled: true }))
  expect(getLoginChallengeUser(token)).toBeNull()

  transaction(() => changeUserAccess(id, { role: 'user', isDisabled: false }))
  vi.setSystemTime(Date.now() + LOGIN_CHALLENGE_LIFETIME_MS)
  expect(getLoginChallengeUser(token)).toBeNull()
})

it('forgets the password when it is changed', () => {
  const id = createTestUser()
  const token = createLoginChallenge(id)
  changePasswordHash(id, 'hash')
  expect(getLoginChallengeUser(token)).toBeNull()
})
