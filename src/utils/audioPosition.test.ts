import { expect, it } from 'vitest'
import { getPlaceToKeep } from '@/utils/audioPosition'

it('starts from the beginning after an episode that is almost over', () => {
  expect(getPlaceToKeep(1200.7, 3600)).toBe(1200)
  expect(getPlaceToKeep(3590, 3600)).toBe(0)
  expect(getPlaceToKeep(3600, 3600)).toBe(0)
  expect(getPlaceToKeep(2, 3600)).toBe(0)
})
