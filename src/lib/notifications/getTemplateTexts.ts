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

const SAMPLE_APP_URL = 'https://rss.example.com'

const forEachEvent = <T>(getValue: (event: NotificationEvent) => T) =>
  Object.fromEntries(
    NOTIFICATION_EVENTS.map(event => [event, getValue(event)])
  ) as Record<NotificationEvent, T>

/** What the form needs, since the user can change the event there. */
export const getTemplateTexts = (
  locale: Locale
): {
  startNames: Record<NotificationEvent, string>
  startTexts: Record<NotificationEvent, Template>
  sampleValues: Record<NotificationEvent, TemplateValues>
} => ({
  startNames: {
    ...forEachEvent(event => getPresetName(event, locale)),
    // Everyone has one from the start, and those for filters are often many
    filter: '',
  },
  startTexts: forEachEvent(event => getPresetText(event, locale)),
  sampleValues: forEachEvent(event =>
    createValues(
      createSample(event, locale),
      createSampleContext(SAMPLE_APP_URL),
      { kind: 'webhook', locale }
    )
  ),
})
