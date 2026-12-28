import { expect, it } from 'vitest'
import type { TargetFields, TargetKind } from '@/types/notifications'
import { joinTargetUrl, splitTargetUrl } from '@/utils/targetUrl'

const EMPTY = splitTargetUrl('webhook', '')

it.each<[TargetKind, Partial<TargetFields>]>([
  ['ntfy', { topic: 'eggs' }],
  [
    'ntfy',
    {
      server: 'https://example.com/push',
      topic: 'eggs',
      username: 'rex@example.com',
      password: '50%/a:b@c#',
    },
  ],
  ['ntfy', { topic: 'eggs', password: 'tk_token' }],
  ['telegram', { token: '123:ab-C_d', chatId: '-100123' }],
])('gives back what was filled in for %s: %o', (kind, changes) => {
  const fields = { ...EMPTY, ...changes }
  expect(splitTargetUrl(kind, joinTargetUrl(kind, fields))).toEqual(fields)
})

it('takes a server without https', () => {
  const fields = { ...EMPTY, server: 'ntfy.example.com/', topic: 'eggs' }
  expect(joinTargetUrl('ntfy', fields)).toBe('https://ntfy.example.com/eggs')
})
