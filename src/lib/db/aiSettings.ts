import { AI_SUMMARY_EVENT } from '@/constants/events'
import { getDb } from '@/lib/db/client'
import { solveEvents } from '@/lib/db/events'
import { isFeatureOn } from '@/lib/db/features'
import type { AiService, AiSettings, AiState, SavedAi } from '@/types/ai'

const getRow = (userId: number) =>
  getDb()
    .prepare(
      `SELECT service, url, key, model, updated_at FROM ai_settings
       WHERE user_id = ?`
    )
    .get(userId)

/** Has the key, so it must never reach the browser. */
export const getAiSettings = (userId: number): AiSettings | null => {
  const row = getRow(userId)
  return row
    ? {
        service: row.service as AiService,
        url: String(row.url),
        key: String(row.key),
        model: String(row.model),
      }
    : null
}

export const getSavedAi = (userId: number): SavedAi | null => {
  const row = getRow(userId)
  return row
    ? {
        service: row.service as AiService,
        url: String(row.url),
        model: String(row.model),
        hasKey: row.key !== '',
        savedAt: Number(row.updated_at),
      }
    : null
}

export const getAiState = (userId: number): AiState => {
  if (!isFeatureOn('ai')) {
    return 'off'
  }
  return getRow(userId) ? 'on' : 'missing'
}

/** Must run in a transaction. */
export const saveAiSettings = (
  userId: number,
  { service, url, key, model }: AiSettings
) => {
  getDb()
    .prepare(
      `INSERT INTO ai_settings (user_id, service, url, key, model, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET
         service = excluded.service, url = excluded.url, key = excluded.key,
         model = excluded.model, updated_at = excluded.updated_at`
    )
    .run(userId, service, url, key, model, Date.now())
  solveEvents('ai', AI_SUMMARY_EVENT, userId)
}

/** Must run in a transaction. */
export const deleteAiSettings = (userId: number) => {
  getDb().prepare('DELETE FROM ai_settings WHERE user_id = ?').run(userId)
  getDb().prepare('DELETE FROM ai_models WHERE user_id = ?').run(userId)
  solveEvents('ai', AI_SUMMARY_EVENT, userId)
}
