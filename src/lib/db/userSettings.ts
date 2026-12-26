import { DEFAULT_USER_SETTINGS } from '@/constants/userSettings'
import { getDb } from '@/lib/db/client'
import type { UserSettings } from '@/types/userSettings'

/** Only changed settings are stored; the rest come from the defaults. */
export const getUserSettings = (userId: number): UserSettings => {
  const row = getDb()
    .prepare('SELECT settings FROM users WHERE id = ?')
    .get(userId)
  return {
    ...DEFAULT_USER_SETTINGS,
    ...(row ? JSON.parse(String(row.settings)) : {}),
  }
}

export const saveUserSettings = (
  userId: number,
  changes: Partial<UserSettings>
) => {
  getDb()
    .prepare('UPDATE users SET settings = json_patch(settings, ?) WHERE id = ?')
    .run(JSON.stringify(changes), userId)
}
