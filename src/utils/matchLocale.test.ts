import { expect, it } from 'vitest'
import { matchLocale } from '@/utils/matchLocale'

it('finds the language that the browser wants the most', () => {
  expect(matchLocale('sv-SE,sv;q=0.9,en;q=0.8')).toBe('sv')
  expect(matchLocale('en;q=0.5,de-AT')).toBe('de')
  expect(matchLocale('it,fr;q=0.8,en;q=0.9')).toBe('en')
  expect(matchLocale('')).toBe('en')
})

it('finds a language that is only there for one country', () => {
  expect(matchLocale('pt-BR,pt;q=0.9,en;q=0.8')).toBe('pt-BR')
  expect(matchLocale('pt-PT,en;q=0.8')).toBe('pt-BR')
  expect(matchLocale('pt')).toBe('pt-BR')
})
