import { expect, it } from 'vitest'
import { cleanWords, splitWords } from '@/utils/filterWords'

it('finishes a word with a comma', () => {
  expect(splitWords('maco', 'macos')).toBe(null)
  expect(splitWords('macos', 'macos,')).toEqual(['macos'])
  expect(splitWords('', 'macos, ios')).toEqual(['macos', ' ios'])
  expect(splitWords('東京', '東京、')).toEqual(['東京'])
})

it('keeps the commas of a title', () => {
  expect(splitWords('Hello, world', 'Hello, worl')).toBe(null)
  expect(splitWords('Hello, world', 'Hello, world,')).toEqual(['Hello, world'])
})

it('takes away what is empty or there already', () => {
  expect(cleanWords([' macos', '', 'macos', 'ios '])).toEqual(['macos', 'ios'])
})
