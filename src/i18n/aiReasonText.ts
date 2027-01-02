import type { useTranslations } from 'next-intl'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type messages from '../../messages/en.json'

type ErrorKey = keyof typeof messages.ai.requestErrors

/** The reasons are the same as for feeds, except those that name the feed. */
export const getAiReasonText = (
  t: ReturnType<typeof useTranslations<'ai'>>,
  tFeedErrors: ReturnType<typeof useTranslations<'feedErrors'>>,
  { errorCode, answer }: { errorCode: string; answer: string | null },
  isAdmin: boolean
) => {
  const key = `requestErrors.${errorCode as ErrorKey}` as const
  const reason = t.has(key)
    ? t(key)
    : getFeedErrorText(tFeedErrors, errorCode, isAdmin)
  return answer ? t('serviceSays', { reason, answer }) : reason
}
