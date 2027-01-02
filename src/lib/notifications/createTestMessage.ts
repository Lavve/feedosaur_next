import type { Locale } from '@/i18n/locales'
import { createMessage } from '@/lib/notifications/createMessage'
import {
  createSample,
  createSampleContext,
} from '@/lib/notifications/createSample'
import { getPresetText, getSentTexts } from '@/lib/notifications/texts'
import type { NotificationMessage, TargetKind } from '@/types/notifications'
import type { DateStyle } from '@/types/userSettings'

export const createTestMessage = (
  kind: TargetKind,
  locale: Locale,
  dateStyle: DateStyle,
  timeZone: string | null,
  appUrl: string
): NotificationMessage => {
  const { title, body } = getSentTexts(locale).test
  const example = getPresetText('filter', locale)
  const message = createMessage(
    createSample('filter', locale),
    createSampleContext(appUrl),
    { kind, locale, dateStyle, timeZone },
    { title, body: `${body}\n\n${example.title}\n${example.body}` }
  )
  return { ...message, data: { test: true, ...message.data } }
}
