import { expect, it } from 'vitest'
import { countPassed } from '@/utils/countPassed'

it('counts only the rows that are above the edge with all of themselves', () => {
  const bottoms = [-80, -30, 0, 40, 90]
  const count = (edge: number) =>
    countPassed(bottoms.length, index => bottoms[index], edge)
  expect([-100, -80, 0, 39, 90].map(count)).toEqual([0, 1, 3, 3, 5])
})
