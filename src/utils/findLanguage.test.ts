import { expect, it } from 'vitest'
import { findLanguage } from '@/utils/findLanguage'

it('reads the codes that feeds have', () => {
  expect(findLanguage(['sv'])).toBe('sv')
  expect(findLanguage(['en-us'])).toBe('en-US')
  expect(findLanguage([' pt_BR '])).toBe('pt-BR')
  expect(findLanguage(['zh-hant-tw'])).toBe('zh-Hant-TW')
})

it('takes the first that is a language', () => {
  expect(findLanguage([undefined, 'English', 'de', 'fr'])).toBe('de')
})

it('leaves out what is not a language', () => {
  for (const value of ['', 'English', 'en, sv', 'und', 'mul', '"><b>', 'e']) {
    expect(findLanguage([value]), value).toBeNull()
  }
})
