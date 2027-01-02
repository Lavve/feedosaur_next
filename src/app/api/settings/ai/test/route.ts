import { getLocale, getTranslations } from 'next-intl/server'
import {
  AI_TEST_ANSWER_MAX_LENGTH,
  AI_TEST_MAX_TOKENS,
  AI_TEST_TIMEOUT_MS,
} from '@/constants/ai'
import { getAiErrorText } from '@/i18n/aiErrorText'
import { askAi } from '@/lib/ai/askAi'
import { readAiDraft } from '@/lib/ai/readAiDraft'
import { withUser } from '@/lib/api/withUser'
import type { AiTestResult } from '@/types/ai'
import { truncate } from '@/utils/text'

const answer = (result: AiTestResult) => Response.json(result)

export const POST = withUser(async (request, user) => {
  const draft = await readAiDraft(request, user.id)
  if (typeof draft === 'string') {
    return answer({ error: draft })
  }
  if (!draft.model) {
    return answer({ error: (await getTranslations('ai.errors'))('model') })
  }
  const language = new Intl.DisplayNames(['en'], { type: 'language' }).of(
    await getLocale()
  )
  try {
    const text = await askAi(draft, {
      instructions: `Answer in ${language}, with one short sentence and nothing else.`,
      text: 'Say hello, as a friendly dinosaur would.',
      maxTokens: AI_TEST_MAX_TOKENS,
      timeoutMs: AI_TEST_TIMEOUT_MS,
    })
    return answer({
      error: null,
      answer: truncate(text, AI_TEST_ANSWER_MAX_LENGTH),
    })
  } catch (cause) {
    return answer({ error: await getAiErrorText(cause, user.role === 'admin') })
  }
})
