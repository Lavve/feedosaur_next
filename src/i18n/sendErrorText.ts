import type { useTranslations } from 'next-intl'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type messages from '../../messages/en.json'

type Translate = ReturnType<typeof useTranslations<'notifications.sendErrors'>>
type SendErrorCode = keyof typeof messages.notifications.sendErrors

/** The reasons are the same as for feeds, except those that name the feed. */
export const getSendErrorText = (
  t: Translate,
  tFeedErrors: Parameters<typeof getFeedErrorText>[0],
  code: string,
  isAdmin: boolean
) =>
  t.has(code as SendErrorCode)
    ? t(code as SendErrorCode)
    : getFeedErrorText(tFeedErrors, code, isAdmin)
