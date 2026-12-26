import { expect, it } from 'vitest'
import { createCursor, isAfterCursor, parseCursor } from '@/utils/articleCursor'

const END = createCursor(1000, 5)

it('can be read again', () => {
  expect(parseCursor(END)).toEqual({ time: 1000, id: 5 })
})

it.each([null, '', '1000', '1_2_3', 'a_b', "1_1' OR 1"])(
  'refuses %j',
  cursor => {
    expect(parseCursor(cursor)).toBeNull()
  }
)

it('knows which articles come after the last one', () => {
  const later = { sortAt: 2000, id: 1 }
  const earlier = { sortAt: 500, id: 9 }
  expect(isAfterCursor(later, END, 'oldest')).toBe(true)
  expect(isAfterCursor(earlier, END, 'oldest')).toBe(false)
  expect(isAfterCursor(later, END, 'newest')).toBe(false)
  expect(isAfterCursor(earlier, END, 'newest')).toBe(true)
})

it('uses the id for articles from the same moment', () => {
  expect(isAfterCursor({ sortAt: 1000, id: 6 }, END, 'oldest')).toBe(true)
  expect(isAfterCursor({ sortAt: 1000, id: 5 }, END, 'oldest')).toBe(false)
})

it('has no end before anything has been loaded', () => {
  expect(isAfterCursor({ sortAt: 1, id: 1 }, null, 'oldest')).toBe(false)
})
