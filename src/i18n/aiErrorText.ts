import { getTranslations } from 'next-intl/server'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import { AiError } from '@/lib/ai/AiError'
import { toFeedError } from '@/lib/feeds/errors'
import type messages from '../../messages/en.json'

type ErrorKey = keyof typeof messages.ai.requestErrors

/** The reasons are the same as for feeds, except those that name the feed. */
export const getAiErrorText = async (cause: unknown, isAdmin: boolean) => {
  const t = await getTranslations('ai')
  const error = toFeedError(cause)
  const key = `requestErrors.${error.code as ErrorKey}` as const
  const reason = t.has(key)
    ? t(key)
    : getFeedErrorText(await getTranslations('feedErrors'), error.code, isAdmin)
  return error instanceof AiError && error.answer
    ? t('serviceSays', { reason, answer: error.answer })
    : reason
}
