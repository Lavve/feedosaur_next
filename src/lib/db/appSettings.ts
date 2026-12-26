import { WORKER_MISSING_AFTER_MS } from '@/constants/feeds'
import { getDb } from '@/lib/db/client'

/** The app can warn when the worker has not been heard from for a while. */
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

export const isWorkerRunning = () => {
  const row = getDb()
    .prepare('SELECT updated_at FROM app_settings WHERE key = ?')
    .get(WORKER_HEARTBEAT_KEY)
  return (
    row !== undefined &&
    Date.now() - Number(row.updated_at) < WORKER_MISSING_AFTER_MS
  )
}
