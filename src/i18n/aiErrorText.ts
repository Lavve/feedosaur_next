import { getTranslations } from 'next-intl/server'
import { getAiReasonText } from '@/i18n/aiReasonText'
import { AiError } from '@/lib/ai/AiError'
import { toFeedError } from '@/lib/feeds/errors'

export const getAiErrorText = async (cause: unknown, isAdmin: boolean) => {
  const error = toFeedError(cause)
  return getAiReasonText(
    await getTranslations('ai'),
    await getTranslations('feedErrors'),
    {
      errorCode: error.code,
      answer: error instanceof AiError ? error.answer : null,
    },
    isAdmin
  )
}
