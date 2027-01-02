import { expect, it } from 'vitest'
import { countWords } from '@/utils/countWords'

it.each([
  ['<p>A well-known egg</p><p>– 3.5 kg</p>', 5],
  ['我喜欢在东京吃寿司。', 6],
  ['<p>ฉันรักประเทศไทย</p>', 3],
  ['서울에서 삽니다', 2],
  ['An egg 在东京', 4],
  ['', 0],
])('counts the words in %j', (html, expected) => {
  expect(countWords(html)).toBe(expected)
})
