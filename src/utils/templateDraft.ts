import {
  ARTICLE_FREQUENCIES,
  ARTICLE_SOURCES,
  NOTIFICATION_EVENTS,
  SEND_TIME_STEP,
  TEMPLATE_BODY_MAX_LENGTH,
  TEMPLATE_NAME_MAX_LENGTH,
  TEMPLATE_TITLE_MAX_LENGTH,
} from '@/constants/notifications'
import { DAY_MS, MINUTE_MS } from '@/constants/time'
import type {
  ArticleFrequency,
  TemplateDraft,
  TemplateSource,
} from '@/types/notifications'

export const DEFAULT_FREQUENCY: ArticleFrequency = 'hour'

export const ALL_FEEDS: TemplateSource = {
  source: 'all',
  subscriptionIds: [],
  categoryIds: [],
}

export const hasSource = ({
  source,
  subscriptionIds,
  categoryIds,
}: TemplateSource) =>
  source === 'all' ||
  (source === 'feeds' ? subscriptionIds : categoryIds).length > 0

const toIds = (value: unknown) =>
  Array.isArray(value) ? value.map(Number) : []

const parseSource = (input: TemplateSource): TemplateSource => {
  const source = ARTICLE_SOURCES.find(item => item === input.source) ?? 'all'
  return {
    source,
    subscriptionIds: source === 'feeds' ? toIds(input.subscriptionIds) : [],
    categoryIds: source === 'categories' ? toIds(input.categoryIds) : [],
  }
}

const parseFrequency = (value: string): ArticleFrequency =>
  Object.hasOwn(ARTICLE_FREQUENCIES, value)
    ? (value as ArticleFrequency)
    : DEFAULT_FREQUENCY

const parseSendMinute = (value: unknown) =>
  typeof value === 'number' &&
  value >= 0 &&
  value < DAY_MS / MINUTE_MS &&
  value % SEND_TIME_STEP === 0
    ? value
    : null

/** Null when something is missing or too long. */
export const parseTemplateDraft = (
  input: TemplateDraft
): TemplateDraft | null => {
  const event = NOTIFICATION_EVENTS.find(item => item === input.event)
  const name = String(input.name).trim()
  const title = String(input.title).trim()
  const body = String(input.body).trim()
  const targetIds = Array.isArray(input.targetIds)
    ? input.targetIds.map(Number)
    : null
  const isComplete =
    name !== '' && title !== '' && body !== '' && targetIds?.length !== 0
  return event &&
    isComplete &&
    name.length <= TEMPLATE_NAME_MAX_LENGTH &&
    title.length <= TEMPLATE_TITLE_MAX_LENGTH &&
    body.length <= TEMPLATE_BODY_MAX_LENGTH
    ? {
        event,
        name,
        title,
        body,
        targetIds,
        frequency:
          event === 'article'
            ? parseFrequency(String(input.frequency))
            : DEFAULT_FREQUENCY,
        sendMinute:
          event === 'article' ? parseSendMinute(input.sendMinute) : null,
        skipsEmpty: event !== 'cleanup' || input.skipsEmpty !== false,
        ...(event === 'article' ? parseSource(input) : ALL_FEEDS),
      }
    : null
}
