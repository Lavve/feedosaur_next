import {
  LOGIN_MAX_CODES,
  LOGIN_MAX_PER_ACCOUNT,
  LOGIN_MAX_PER_CLIENT,
  LOGIN_WINDOW_MS,
} from '@/constants/auth'

type Attempts = { count: number; resetAt: number }

const MAX_ENTRIES = 10_000

const store = globalThis as typeof globalThis & {
  feedosaurLoginAttempts?: Map<string, Attempts>
}
store.feedosaurLoginAttempts ??= new Map()
const attempts = store.feedosaurLoginAttempts

const getKeys = (email: string, address: string) => {
  const account = email.toLowerCase()
  return {
    client: `client:${address}:${account}`,
    account: `account:${account}`,
  }
}

const CODE_PREFIX = 'code:'
const getCodeKey = (userId: number) => `${CODE_PREFIX}${userId}`

const getCount = (key: string) => {
  const entry = attempts.get(key)
  return entry && entry.resetAt > Date.now() ? entry.count : 0
}

const removeOld = () => {
  const now = Date.now()
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) {
      attempts.delete(key)
    }
  }
  for (const key of attempts.keys()) {
    if (attempts.size < MAX_ENTRIES) {
      break
    }
    // Or someone could get new attempts by filling the list with made-up emails
    if (!key.startsWith(CODE_PREFIX)) {
      attempts.delete(key)
    }
  }
}

const increase = (key: string) => {
  const count = getCount(key)
  if (count > 0) {
    const entry = attempts.get(key)
    if (entry) {
      entry.count = count + 1
    }
    return
  }
  if (attempts.size >= MAX_ENTRIES) {
    removeOld()
  }
  attempts.set(key, { count: 1, resetAt: Date.now() + LOGIN_WINDOW_MS })
}

/**
 * Counts the attempt before the password is checked, so that many attempts at
 * the same time cannot slip through. Returns false when there are too many.
 */
export const registerLoginAttempt = (email: string, address: string) => {
  const keys = getKeys(email, address)
  if (
    getCount(keys.client) >= LOGIN_MAX_PER_CLIENT ||
    getCount(keys.account) >= LOGIN_MAX_PER_ACCOUNT
  ) {
    return false
  }
  increase(keys.client)
  increase(keys.account)
  return true
}

export const clearLoginAttempts = (email: string, address: string) => {
  const keys = getKeys(email, address)
  attempts.delete(keys.client)
  attempts.delete(keys.account)
}

/** Like `registerLoginAttempt()`, for the code of a two-step login. */
export const registerCodeAttempt = (userId: number) => {
  const key = getCodeKey(userId)
  if (getCount(key) >= LOGIN_MAX_CODES) {
    return false
  }
  increase(key)
  return true
}

export const clearCodeAttempts = (userId: number) => {
  attempts.delete(getCodeKey(userId))
}
