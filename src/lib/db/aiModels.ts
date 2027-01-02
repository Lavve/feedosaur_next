import { getDb } from '@/lib/db/client'
import type { AiModels, AiService, AiSettings } from '@/types/ai'

export const getAiModels = (userId: number): AiModels | null => {
  const row = getDb()
    .prepare(
      'SELECT service, url, models, fetched_at FROM ai_models WHERE user_id = ?'
    )
    .get(userId)
  return row
    ? {
        service: row.service as AiService,
        url: String(row.url),
        names: JSON.parse(String(row.models)),
        fetchedAt: Number(row.fetched_at),
      }
    : null
}

export const saveAiModels = (
  userId: number,
  { service, url }: Pick<AiSettings, 'service' | 'url'>,
  names: string[]
) => {
  getDb()
    .prepare(
      `INSERT OR REPLACE INTO ai_models
         (user_id, service, url, models, fetched_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(userId, service, url, JSON.stringify(names), Date.now())
}
