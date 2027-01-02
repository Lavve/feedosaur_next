import { expect, it } from 'vitest'
import { createMatcher } from '@/lib/filters/createMatcher'
import type { FilterCondition } from '@/types/filters'

const ARTICLE = {
  title: 'En ny bilåtervinning öppnar',
  author: 'Rex',
  url: 'https://example.com/a',
  contentHtml: '<p>Stor<b>satsning</b> på <a title="hemlig">skrot</a></p>',
}
const matches = (
  match: 'all' | 'any',
  ...conditions: [
    FilterCondition['field'],
    FilterCondition['op'],
    ...string[],
  ][]
) =>
  createMatcher({
    match,
    conditions: conditions.map(([field, op, ...values]) => ({
      field,
      op,
      values,
    })),
  })(ARTICLE)

it('does not care about case', () => {
  expect(matches('all', ['title', 'contains', 'NY BIL'])).toBe(true)
})

it('knows where Swedish words end', () => {
  expect(matches('all', ['title', 'word', 'bil'])).toBe(false)
  expect(matches('all', ['title', 'word', 'tervinning'])).toBe(false)
  expect(matches('all', ['title', 'word', 'öppnar'])).toBe(true)
})

it.each([
  ['東京都に住んでいます', ['東京', '東京都', '住んで'], ['京都', '京']],
  ['我喜欢在东京吃寿司', ['东京', '喜欢'], ['欢在', '京']],
  ['ฉันรักประเทศไทย', ['รัก', 'ประเทศไทย'], ['ประ', 'ัก']],
  ['서울에서 삽니다', ['서울에서'], ['서울']],
  ['新しいiPhone15が発売', ['iphone15', '発売'], ['iphone', '売']],
  ['well-known c++ 𠮷', ['known', 'c++', '𠮷'], ['now']],
])('knows where words end in %s', (title, words, parts) => {
  const has = (word: string) =>
    createMatcher({
      match: 'all',
      conditions: [{ field: 'title', op: 'word', values: [word] }],
    })({ ...ARTICLE, title })
  expect(words.filter(word => !has(word))).toEqual([])
  expect(parts.filter(has)).toEqual([])
})

it('reads the text and not the HTML', () => {
  expect(matches('all', ['text', 'contains', 'skrot'])).toBe(true)
  expect(matches('all', ['text', 'contains', 'hemlig'])).toBe(false)
})

it('takes special characters as they are', () => {
  expect(matches('all', ['title', 'contains', '.*'])).toBe(false)
  expect(matches('all', ['title', 'word', '('])).toBe(false)
})

it('needs only one of the words in a condition', () => {
  expect(matches('all', ['title', 'contains', 'båt', 'bil'])).toBe(true)
  expect(matches('all', ['title', 'word', 'båt', 'bil'])).toBe(false)
  expect(matches('all', ['author', 'equals', 'trixie', 'rex'])).toBe(true)
})

it('needs none of the words that may not be there', () => {
  expect(matches('all', ['title', 'not_contains', 'båt', 'tåg'])).toBe(true)
  expect(matches('all', ['title', 'not_contains', 'båt', 'bil'])).toBe(false)
})

it('needs all conditions, or only one', () => {
  const right = ['author', 'equals', 'rex'] as const
  const wrong = ['author', 'equals', 'trixie'] as const
  expect(matches('all', [...right], [...wrong])).toBe(false)
  expect(matches('any', [...right], [...wrong])).toBe(true)
})
