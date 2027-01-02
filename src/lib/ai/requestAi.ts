import {
  AI_ANSWER_MAX_BYTES,
  AI_COMPANIES,
  AI_ERROR_MAX_LENGTH,
  CLAUDE_API_VERSION,
} from '@/constants/ai'
import { AiError } from '@/lib/ai/AiError'
import { askService } from '@/lib/feeds/request'
import type { AiSettings } from '@/types/ai'
import { isOwnService } from '@/utils/aiServices'
import { truncate } from '@/utils/text'

type Connection = Omit<AiSettings, 'model'>

const getHeaders = ({ service, key }: Connection): Record<string, string> => {
  if (service === 'claude') {
    return { 'x-api-key': key, 'anthropic-version': CLAUDE_API_VERSION }
  }
  return key ? { authorization: `Bearer ${key}` } : {}
}

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** Google has a list around it, and Mistral calls it something else. */
const getErrorAnswer = (answer: unknown) => {
  const { error, detail } = ((Array.isArray(answer) ? answer[0] : answer) ??
    {}) as { error?: string | { message?: unknown }; detail?: unknown }
  const message = (typeof error === 'object' ? error?.message : error) ?? detail
  return typeof message === 'string' && message.trim()
    ? truncate(message.trim(), AI_ERROR_MAX_LENGTH)
    : null
}

/** What comes back is from another site, so check it before it is used. */
export const requestAi = async (
  connection: Connection,
  path: string,
  timeoutMs: number,
  body?: unknown
): Promise<unknown> => {
  const { service, url } = connection
  const address = isOwnService(service) ? url : AI_COMPANIES[service].url
  const { status, text } = await askService(address + path, {
    headers: getHeaders(connection),
    body,
    maxBytes: AI_ANSWER_MAX_BYTES,
    timeoutMs,
  })
  const answer = parse(text)
  if (status < 200 || status > 299) {
    throw new AiError(
      `http_${status}`,
      `The AI service answered with an error (${status})`,
      getErrorAnswer(answer)
    )
  }
  if (typeof answer !== 'object' || answer === null) {
    throw new AiError('not_ai', 'The address is not an AI service')
  }
  return answer
}
