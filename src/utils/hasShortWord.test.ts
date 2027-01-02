import { expect, it } from 'vitest'
import { hasShortWord } from '@/utils/hasShortWord'

it.each([
  ['au', true],
  ['fossil au ', true],
  ['aud', false],
  ['"au" fossil', false],
  [' ', false],
  ['東京', false],
  ['東京 au', true],
])('knows if %j has a short word', (search, expected) => {
  expect(hasShortWord(search)).toBe(expected)
})
