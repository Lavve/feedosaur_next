import { expect, it } from 'vitest'
import { getFilterReturnPath } from '@/utils/filterReturnPath'

it('goes back to where the filter was opened', () => {
  expect(getFilterReturnPath({ feed: '3' })).toBe('/feeds/3')
  expect(getFilterReturnPath({ category: '4' })).toBe('/categories/4')
  expect(getFilterReturnPath({})).toBe('/filters')
  expect(getFilterReturnPath({ feed: '//example.com' })).toBe('/filters')
})
