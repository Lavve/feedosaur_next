import { AiError } from '@/lib/ai/AiError'
import { requestAi } from '@/lib/ai/requestAi'
import type { AiQuestion, AiService, AiSettings } from '@/types/ai'

type ClaudeAnswer = { content?: { type?: string; text?: unknown }[] }
type OpenAiAnswer = { choices?: { message?: { content?: unknown } }[] }

/** The others may not know the new name for the longest answer. */
const NEW_LIMIT: AiService[] = ['openai', 'groq']

/** Some models write what they think first, in the answer itself. */
const THOUGHTS = /^\s*<think>[\s\S]*?<\/think>/

const askClaude = async (
  settings: AiSettings,
  { instructions, text, maxTokens, timeoutMs }: AiQuestion
) => {
  const { content } = (await requestAi(settings, '/messages', timeoutMs, {
    model: settings.model,
    max_tokens: maxTokens,
    system: instructions,
    messages: [{ role: 'user', content: text }],
  })) as ClaudeAnswer
  return Array.isArray(content)
    ? content
        .filter(block => block?.type === 'text')
        .map(block => String(block.text))
        .join('')
    : null
}

const askOpenAi = async (
  settings: AiSettings,
  { instructions, text, maxTokens, timeoutMs }: AiQuestion
) => {
  const limit = NEW_LIMIT.includes(settings.service)
    ? 'max_completion_tokens'
    : 'max_tokens'
  const { choices } = (await requestAi(
    settings,
    '/chat/completions',
    timeoutMs,
    {
      model: settings.model,
      [limit]: maxTokens,
      messages: [
        { role: 'system', content: instructions },
        { role: 'user', content: text },
      ],
    }
  )) as OpenAiAnswer
  if (!Array.isArray(choices)) {
    return null
  }
  const content = choices[0]?.message?.content
  return typeof content === 'string' ? content.replace(THOUGHTS, '') : ''
}

/** The answer is only text, and as unsafe as the articles it is made from. */
export const askAi = async (settings: AiSettings, question: AiQuestion) => {
  const ask = settings.service === 'claude' ? askClaude : askOpenAi
  const answer = await ask(settings, question)
  if (answer === null) {
    throw new AiError('not_ai', 'The address is not an AI service')
  }
  if (!answer.trim()) {
    throw new AiError('no_answer', 'The model gave no answer')
  }
  return answer.trim()
}
