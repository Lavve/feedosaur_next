import type { SQLOutputValue } from 'node:sqlite'
import { MAX_TARGETS } from '@/constants/notifications'
import type { Locale } from '@/i18n/locales'
import { getDb } from '@/lib/db/client'
import type {
  NotificationTarget,
  TargetContext,
  TargetDraft,
  TargetKind,
} from '@/types/notifications'

const COLUMNS =
  'id, name, kind, url, app_url, locale, enabled, error_code, sent_at'

const toTarget = (row: Record<string, SQLOutputValue>): NotificationTarget => ({
  id: Number(row.id),
  name: String(row.name),
  kind: row.kind as TargetKind,
  url: String(row.url),
  appUrl: String(row.app_url),
  locale: row.locale as Locale,
  isEnabled: row.enabled === 1,
  errorCode: row.error_code === null ? null : String(row.error_code),
  hasWorked: row.sent_at !== null,
})

export const getTargets = (userId: number) =>
  getDb()
    .prepare(
      `SELECT ${COLUMNS} FROM notification_targets
       WHERE user_id = ? ORDER BY name COLLATE NOCASE, id`
    )
    .all(userId)
    .map(toTarget)

export const getTarget = (userId: number, id: number) => {
  const row = getDb()
    .prepare(
      `SELECT ${COLUMNS} FROM notification_targets WHERE user_id = ? AND id = ?`
    )
    .get(userId, id)
  return row ? toTarget(row) : null
}

export const getDeviceTargetId = (userId: number, sessionHash: string) => {
  const row = getDb()
    .prepare(
      `SELECT id FROM notification_targets
       WHERE user_id = ? AND session_hash = ?`
    )
    .get(userId, sessionHash)
  return row ? Number(row.id) : null
}

export const countActiveTargets = (userId: number) =>
  getTargets(userId).filter(({ isEnabled }) => isEnabled).length

const dropDeliveries = (id: number) => {
  getDb()
    .prepare('DELETE FROM notification_deliveries WHERE target_id = ?')
    .run(id)
}

/** Must run in a transaction. Returns false when there are too many. */
export const addTarget = (
  userId: number,
  { name, kind, url }: TargetDraft,
  { appUrl, locale }: TargetContext,
  isTested = false,
  /** Only for a browser, which goes away when it is signed out. */
  sessionHash: string | null = null
) => {
  if (getTargets(userId).length >= MAX_TARGETS) {
    return false
  }
  getDb()
    .prepare(
      `INSERT INTO notification_targets
         (user_id, name, kind, url, app_url, locale, created_at, sent_at,
          session_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      name,
      kind,
      url,
      appUrl,
      locale,
      Date.now(),
      isTested ? Date.now() : null,
      sessionHash
    )
  return true
}

/**
 * Must run in a transaction. What waits to be sent is written for the old kind
 * of target, so it is dropped.
 */
export const changeTarget = (
  id: number,
  { name, kind, url }: TargetDraft,
  { appUrl, locale }: TargetContext,
  isTested = false
) => {
  getDb()
    .prepare(
      `UPDATE notification_targets SET
         sent_at = CASE WHEN :isTested THEN :now
                        WHEN url = :url THEN sent_at END,
         name = :name, kind = :kind, url = :url,
         app_url = :appUrl, locale = :locale, error_code = NULL
       WHERE id = :id`
    )
    .run({
      id,
      name,
      kind,
      url,
      appUrl,
      locale,
      isTested: isTested ? 1 : 0,
      now: Date.now(),
    })
  dropDeliveries(id)
}

/** Must run in a transaction. */
export const setTargetEnabled = (id: number, isEnabled: boolean) => {
  getDb()
    .prepare(
      `UPDATE notification_targets SET enabled = ?, error_code = NULL
       WHERE id = ?`
    )
    .run(isEnabled ? 1 : 0, id)
  dropDeliveries(id)
}

export const deleteTarget = (userId: number, id: number) => {
  getDb()
    .prepare('DELETE FROM notification_targets WHERE user_id = ? AND id = ?')
    .run(userId, id)
}

export const saveTargetWorks = (id: number) => {
  getDb()
    .prepare(
      `UPDATE notification_targets SET error_code = NULL, sent_at = ?
       WHERE id = ?`
    )
    .run(Date.now(), id)
}

export const saveTargetError = (id: number, errorCode: string) => {
  getDb()
    .prepare(
      `UPDATE notification_targets SET error_code = :errorCode
       WHERE id = :id AND error_code IS NOT :errorCode`
    )
    .run({ id, errorCode })
}
