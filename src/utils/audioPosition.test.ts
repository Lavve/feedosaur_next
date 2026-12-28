import { expect, it } from 'vitest'
import { getPlaceToKeep, isHeard } from '@/utils/audioPosition'

it('starts from the beginning after an episode that is almost over', () => {
  expect(getPlaceToKeep(1200.7, 3600)).toBe(1200)
  expect(getPlaceToKeep(3590, 3600)).toBe(0)
  expect(getPlaceToKeep(3600, 3600)).toBe(0)
  expect(getPlaceToKeep(2, 3600)).toBe(0)
})

it('has been heard close to the end, but not at the start of a short sound', () => {
  expect(isHeard(3590, 3600)).toBe(true)
  expect(isHeard(3000, 3600)).toBe(false)
  expect(isHeard(1, 10)).toBe(false)
  expect(isHeard(10, 10)).toBe(true)
})
