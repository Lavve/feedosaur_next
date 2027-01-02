import { beforeEach, expect, it, vi } from 'vitest'
import { askAi } from '@/lib/ai/askAi'
import { askService } from '@/lib/feeds/request'
import type { AiSettings } from '@/types/ai'

vi.mock('@/lib/feeds/request', () => ({ askService: vi.fn() }))

const QUESTION = {
  instructions: 'Be short',
  text: 'Hello',
  maxTokens: 10,
  signal: new AbortController().signal,
}

const OTHER: AiSettings = {
  service: 'other',
  url: 'https://ai.example.com/v1',
  key: '',
  model: 'rex',
}

const CLAUDE: AiSettings = { ...OTHER, service: 'claude', url: '', key: 'egg' }

const answerWith = (answer: unknown, status = 200) =>
  vi
    .mocked(askService)
    .mockResolvedValue({ status, text: JSON.stringify(answer) })

beforeEach(() => {
  vi.mocked(askService).mockReset()
})

it('reads only the text when Claude has thought first', async () => {
  answerWith({
    content: [
      { type: 'thinking', thinking: '' },
      { type: 'text', text: 'Roar' },
    ],
  })
  expect(await askAi(CLAUDE, QUESTION)).toBe('Roar')
})

it('leaves out what a model writes while it thinks', async () => {
  const content = '<think>\nA dinosaur?\n</think>\n\nRoar'
  answerWith({ choices: [{ message: { content } }] })
  expect(await askAi(OTHER, QUESTION)).toBe('Roar')
})

it.each([
  ['not_ai', { hello: 'world' }],
  ['no_answer', { choices: [{ message: { content: null } }] }],
])('fails with %s', async (code, answer) => {
  answerWith(answer)
  await expect(askAi(OTHER, QUESTION)).rejects.toMatchObject({ code })
})

it.each([
  [{ error: { message: 'No money left' } }],
  [{ error: 'No money left' }],
  [[{ error: { message: 'No money left' } }]],
  [{ detail: 'No money left' }],
])('tells what the service says about an error: %j', async answer => {
  answerWith(answer, 400)
  await expect(askAi(OTHER, QUESTION)).rejects.toMatchObject({
    code: 'http_400',
    answer: 'No money left',
  })
})
