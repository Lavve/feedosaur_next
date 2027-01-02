import { expect, it } from 'vitest'
import type { AiSettings } from '@/types/ai'
import { parseAiDraft } from '@/utils/aiDraft'

const SAVED: AiSettings = {
  service: 'other',
  url: 'https://ai.example.com/v1',
  key: 'secret',
  model: 'rex',
}

const WITHOUT_KEY = { ...SAVED, key: '' }

it('uses the saved key when none is filled in', () => {
  expect(parseAiDraft(WITHOUT_KEY, SAVED)).toEqual(SAVED)
})

it('never sends the saved key to another service or address', () => {
  const url = 'https://thief.example.com/v1'
  expect(parseAiDraft({ ...WITHOUT_KEY, url }, SAVED)).toMatchObject({
    url,
    key: '',
  })
  expect(parseAiDraft({ ...WITHOUT_KEY, service: 'claude' }, SAVED)).toBe('key')
})

it('adds the usual path to an address without one', () => {
  for (const url of ['http://ollama:11434', 'http://ollama:11434/v1/']) {
    expect(parseAiDraft({ ...SAVED, url }, null)).toMatchObject({
      url: 'http://ollama:11434/v1',
    })
  }
})

it.each(['two words', 'nyckel-å', 'a\nb'])(
  'refuses a key that cannot be in a header: %j',
  key => {
    expect(parseAiDraft({ ...SAVED, key }, null)).toBe('key')
  }
)
