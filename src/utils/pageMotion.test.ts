import { expect, it } from 'vitest'
import { getMotion } from '@/utils/pageMotion'

const FEED = '/?view=all&feed=3'

it('moves in and out, but not between the menus', () => {
  expect(getMotion('/feeds', '/feeds/3', null, false)).toBe('forward')
  expect(getMotion(FEED, '/feeds/3', null, false)).toBe('forward')
  expect(getMotion('/feeds/3', '/feeds', null, false)).toBe('back')
  expect(getMotion('/feeds/3', FEED, 'back', true)).toBe('back')
  expect(getMotion('/', '/feeds', 'aside', false)).toBeNull()
  expect(getMotion('/feeds/3', '/settings', 'aside', false)).toBeNull()
})

it("stays still for the browser's own back and forward", () => {
  expect(getMotion('/feeds/3', '/feeds', null, true)).toBeNull()
  expect(getMotion('/feeds', '/feeds/3', null, true)).toBeNull()
})
