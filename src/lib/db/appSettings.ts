import { WORKER_MISSING_AFTER_MS } from '@/constants/feeds'
import { getDb } from '@/lib/db/client'

export const WORKER_HEARTBEAT_KEY = 'worker.lastSeenAt'

export const setAppSetting = (key: string, value: unknown) => {
  getDb()
    .prepare(
      `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET
         value = excluded.value, updated_at = excluded.updated_at`
    )
    .run(key, JSON.stringify(value), Date.now())
}

export const getAppSetting = <T>(key: string): T | undefined => {
  const row = getDb()
    .prepare('SELECT value FROM app_settings WHERE key = ?')
    .get(key)
  return row && JSON.parse(String(row.value))
}

export const getWorkerSeenAt = () =>
  getAppSetting<number>(WORKER_HEARTBEAT_KEY) ?? null

export const isWorkerRunning = () =>
  Date.now() - (getWorkerSeenAt() ?? 0) < WORKER_MISSING_AFTER_MS
