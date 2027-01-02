import { getDb } from '@/lib/db/client'

const isTimeZone = (value: string) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return true
  } catch {
    return false
  }
}

/** Null when no browser has told it yet. */
export const getTimeZone = (userId: number) => {
  const row = getDb()
    .prepare('SELECT time_zone FROM users WHERE id = ?')
    .get(userId)
  return row?.time_zone ? String(row.time_zone) : null
}

/**
 * Follows the device, except when that would move a chosen time of the day
 * without the user seeing it.
 */
export const saveTimeZone = (
  userId: number,
  timeZone: string,
  isShown = false
) => {
  if (!isTimeZone(timeZone)) {
    return
  }
  getDb()
    .prepare(
      `UPDATE users SET time_zone = :timeZone
       WHERE id = :userId AND (:isShown = 1 OR time_zone IS NULL OR NOT EXISTS (
         SELECT 1 FROM notification_templates
         WHERE user_id = :userId AND send_minute IS NOT NULL
       ))`
    )
    .run({ userId, timeZone, isShown: isShown ? 1 : 0 })
}
