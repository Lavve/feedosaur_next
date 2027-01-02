import { expect, it, vi } from 'vitest'
import { AI_SUMMARY_TEXT_MAX_LENGTH } from '@/constants/ai'
import { askAi } from '@/lib/ai/askAi'
import { summarizeArticles } from '@/lib/ai/summarizeArticles'
import type { AiSettings } from '@/types/ai'

vi.mock('@/lib/ai/askAi', () => ({ askAi: vi.fn() }))

const SETTINGS: AiSettings = {
  service: 'other',
  url: 'https://ai.example.com/v1',
  key: '',
  model: 'rex',
}

const summarize = (html = '<p>Text</p>') =>
  summarizeArticles(
    SETTINGS,
    [{ title: 'Egg', feed: 'Nest', html }],
    'sv',
    new AbortController().signal
  )

it('sends only the beginning of the text, and asks for the right language', async () => {
  vi.mocked(askAi).mockResolvedValue('Ett ägg')
  await summarize(`<p>An <b>egg</b></p>${'<p>word</p>'.repeat(2000)}`)
  const question = vi.mocked(askAi).mock.lastCall?.[1]
  const [article] = JSON.parse(question?.text ?? '')
  expect(question?.instructions).toContain('Swedish')
  expect(article.text).toMatch(/^An egg word/)
  expect(article.text.length).toBeLessThanOrEqual(AI_SUMMARY_TEXT_MAX_LENGTH)
})

it('has no links or Markdown from the answer', async () => {
  vi.mocked(askAi).mockResolvedValue(
    '# News\n\n**Eggs** hatch, see [the nest](https://example.org/a) or https://example.org/b now'
  )
  expect(await summarize()).toBe('News\nEggs hatch, see the nest or now')
})

it('fails when only a link is left', async () => {
  vi.mocked(askAi).mockResolvedValue('https://example.org')
  await expect(summarize()).rejects.toMatchObject({ code: 'no_answer' })
})
