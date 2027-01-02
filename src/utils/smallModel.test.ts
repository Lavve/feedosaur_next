import { expect, it } from 'vitest'
import { findSmallModel } from '@/utils/smallModel'

it.each([
  [
    'claude',
    ['claude-haiku-4-5-20251001', 'claude-opus-5-6', 'claude-haiku-5-5'],
    'claude-haiku-5-5',
  ],
  [
    'openai',
    ['gpt-5.4-nano', 'gpt-5.6-luna', 'gpt-6-luna', 'gpt-6', 'gpt-4o-mini-tts'],
    'gpt-6-luna',
  ],
  [
    'gemini',
    [
      'models/gemini-3.1-flash-lite',
      'models/gemini-3.5-flash-lite',
      'models/gemini-4-flash-lite-preview',
    ],
    'models/gemini-3.5-flash-lite',
  ],
  ['xai', ['grok-4.6'], null],
  ['ollama', ['claude-haiku-5-5'], null],
] as const)('finds the newest small model of %s', (service, models, found) => {
  expect(findSmallModel(service, [...models])).toBe(found)
})
