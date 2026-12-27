import { expect, it } from 'vitest'
import { truncate } from '@/utils/text'

it('never gives more than the limit, and keeps what fits', () => {
  expect(truncate('Nest News', 9)).toBe('Nest News')
  expect(truncate('Nest News Daily', 11)).toBe('Nest News…')
  expect(truncate('Pterodactyl', 5)).toBe('Pter…')
})
