import {
  NOTIFICATION_EVENTS,
  TEMPLATE_BODY_MAX_LENGTH,
  TEMPLATE_NAME_MAX_LENGTH,
  TEMPLATE_TITLE_MAX_LENGTH,
} from '@/constants/notifications'
import type { TemplateDraft } from '@/types/notifications'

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
    ? { event, name, title, body, targetIds }
    : null
}
