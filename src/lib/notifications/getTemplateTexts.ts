import { NOTIFICATION_EVENTS } from '@/constants/notifications'
import type { Locale } from '@/i18n/locales'
import { createValues } from '@/lib/notifications/createMessage'
import {
  createSample,
  createSampleContext,
} from '@/lib/notifications/createSample'
import { getPresetName, getPresetText } from '@/lib/notifications/texts'
import type {
  NotificationEvent,
  Template,
  TemplateValues,
} from '@/types/notifications'
import type { DateStyle } from '@/types/userSettings'

const SAMPLE_APP_URL = 'https://rss.example.com'

const forEachEvent = <T>(getValue: (event: NotificationEvent) => T) =>
  Object.fromEntries(
    NOTIFICATION_EVENTS.map(event => [event, getValue(event)])
  ) as Record<NotificationEvent, T>

/** What the form needs, since the user can change the event there. */
export const getTemplateTexts = (
  locale: Locale,
  dateStyle: DateStyle,
  timeZone: string | null
): {
  startNames: Record<NotificationEvent, string>
  startTexts: Record<NotificationEvent, Template>
  sampleValues: Record<NotificationEvent, TemplateValues>
} => ({
  startNames: forEachEvent(event => getPresetName(event, locale)),
  startTexts: forEachEvent(event => getPresetText(event, locale)),
  sampleValues: forEachEvent(event =>
    createValues(
      createSample(event, locale),
      createSampleContext(SAMPLE_APP_URL),
      { kind: 'webhook', locale, dateStyle, timeZone }
    )
  ),
})
