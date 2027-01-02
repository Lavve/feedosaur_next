import {
  DELIVERY_MAX_WAIT_MS,
  DELIVERY_RETRY_MS,
  DEVICE_GONE,
} from '@/constants/notifications'
import { FROM_SUBSCRIBED, IS_UNREAD, IS_VISIBLE } from '@/lib/db/articleSql'
import { getDb } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import {
  getTargets,
  saveTargetError,
  saveTargetWorks,
} from '@/lib/db/notificationTargets'
import {
  getTemplates,
  saveTemplateNotified,
  saveTemplateSent,
} from '@/lib/db/notificationTemplates'
import { getTimeZone } from '@/lib/db/timeZone'
import { getUserSettings } from '@/lib/db/userSettings'
import { createMessage } from '@/lib/notifications/createMessage'
import { getPresetText } from '@/lib/notifications/texts'
import type {
  Delivery,
  Notice,
  NotificationMessage,
  TargetKind,
} from '@/types/notifications'

const countUnread = (userId: number) =>
  Number(
    getDb()
      .prepare(
        `SELECT COUNT(*) AS count ${FROM_SUBSCRIBED}
         WHERE ${IS_VISIBLE} AND ${IS_UNREAD}`
      )
      .get({ userId })?.count
  )

const addDelivery = (
  targetId: number,
  templateId: number,
  message: NotificationMessage,
  now: number
) => {
  getDb()
    .prepare(
      `INSERT INTO notification_deliveries
         (target_id, template_id, message, next_at, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(targetId, templateId, JSON.stringify(message), now, now)
}

/** Must run in a transaction. */
export const notifyUser = (userId: number, notices: Notice[]) => {
  if (!isFeatureOn('notifications')) {
    return
  }
  const targets = getTargets(userId).filter(({ isEnabled }) => isEnabled)
  const templates = getTemplates(userId).filter(({ isEnabled }) => isEnabled)
  if (targets.length === 0 || templates.length === 0 || notices.length === 0) {
    return
  }
  const time = Date.now()
  const unread = countUnread(userId)
  const settings = getUserSettings(userId)
  const timeZone = getTimeZone(userId)
  for (const { details, templateIds, eventIds } of notices) {
    const isEmpty =
      details.event === 'cleanup' && details.articles + details.backups === 0
    const chosen = templates.filter(
      ({ id, event, skipsEmpty }) =>
        event === details.event &&
        (templateIds?.includes(id) ?? true) &&
        !(isEmpty && skipsEmpty)
    )
    for (const { id: templateId, preset, text, targetIds } of chosen) {
      for (const { id, kind, appUrl, ...target } of targets) {
        if (targetIds && !targetIds.includes(id)) {
          continue
        }
        const locale = settings.language ?? target.locale
        const message = createMessage(
          details,
          { unread, appUrl, time, eventIds },
          { kind, locale, dateStyle: settings, timeZone },
          text ?? getPresetText(preset, locale)
        )
        addDelivery(id, templateId, message, time)
        saveTemplateNotified(templateId, time)
      }
    }
  }
}

export const getDueDeliveries = (limit: number): Delivery[] =>
  getDb()
    .prepare(
      `SELECT d.id, d.target_id, d.template_id, d.message, d.attempts, t.kind, t.url
       FROM notification_deliveries d
       JOIN notification_targets t ON t.id = d.target_id
       WHERE d.next_at <= ? ORDER BY d.next_at, d.id LIMIT ?`
    )
    .all(Date.now(), limit)
    .map(row => ({
      id: Number(row.id),
      targetId: Number(row.target_id),
      templateId: row.template_id === null ? null : Number(row.template_id),
      kind: row.kind as TargetKind,
      url: String(row.url),
      attempts: Number(row.attempts),
      message: JSON.parse(String(row.message)),
    }))

const deleteDelivery = (id: number) => {
  getDb().prepare('DELETE FROM notification_deliveries WHERE id = ?').run(id)
}

/** Must run in a transaction. */
export const saveSent = ({ id, targetId, templateId }: Delivery) => {
  deleteDelivery(id)
  saveTargetWorks(targetId)
  if (templateId !== null) {
    saveTemplateSent(templateId)
  }
}

/** Must run in a transaction. */
export const saveNotSent = (
  { id, targetId, attempts }: Delivery,
  { code, retryAfterMs }: { code: string; retryAfterMs: number | null }
) => {
  saveTargetError(targetId, code)
  const waitMs =
    code === DEVICE_GONE ? undefined : DELIVERY_RETRY_MS.at(attempts)
  if (waitMs === undefined) {
    deleteDelivery(id)
    return
  }
  getDb()
    .prepare(
      `UPDATE notification_deliveries SET attempts = attempts + 1, next_at = ?
       WHERE id = ?`
    )
    .run(
      Date.now() +
        Math.max(waitMs, Math.min(retryAfterMs ?? 0, DELIVERY_MAX_WAIT_MS)),
      id
    )
}
