import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  LOGIN_MAX_CODES,
  LOGIN_MAX_PER_CLIENT,
  LOGIN_WINDOW_MS,
} from '@/constants/auth'
import {
  clearLoginAttempts,
  registerCodeAttempt,
  registerLoginAttempt,
} from '@/lib/auth/loginLimiter'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  clearLoginAttempts('rex@example.com', '1.1.1.1')
  vi.useRealTimers()
})

const tryTooMany = () => {
  for (let count = 0; count < LOGIN_MAX_PER_CLIENT; count++) {
    expect(registerLoginAttempt('rex@example.com', '1.1.1.1')).toBe(true)
  }
}

it('stops after too many attempts, whatever case the email is in', () => {
  tryTooMany()
  expect(registerLoginAttempt('REX@example.com', '1.1.1.1')).toBe(false)
})

it('allows new attempts after a while', () => {
  tryTooMany()
  vi.advanceTimersByTime(LOGIN_WINDOW_MS + 1)
  expect(registerLoginAttempt('rex@example.com', '1.1.1.1')).toBe(true)
})

it('remembers wrong codes when many made-up users try to sign in', () => {
  for (let count = 0; count < LOGIN_MAX_CODES; count++) {
    expect(registerCodeAttempt(1)).toBe(true)
  }
  for (let count = 0; count < 10_000; count++) {
    registerLoginAttempt(`${count}@example.com`, '1.1.1.1')
  }
  expect(registerCodeAttempt(1)).toBe(false)
})
