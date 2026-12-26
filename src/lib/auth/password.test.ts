import { expect, it } from 'vitest'
import { hashPassword, verifyPassword } from '@/lib/auth/password'

it('only accepts the right password', async () => {
  const hash = await hashPassword('eggs-in-a-nest')
  expect(await verifyPassword('eggs-in-a-nest', hash)).toBe(true)
  expect(await verifyPassword('eggs-in-a-nesT', hash)).toBe(false)
})

it('does not care how the keyboard writes a letter', async () => {
  const hash = await hashPassword('\u00e4gg-i-ett-bo')
  expect(await verifyPassword('a\u0308gg-i-ett-bo', hash)).toBe(true)
})

it.each(['', 'nonsense', 'scrypt$1$2'])(
  'never accepts a user whose password is saved as %j',
  async hash => {
    expect(await verifyPassword('', hash)).toBe(false)
  }
)
