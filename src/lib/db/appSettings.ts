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

/** Undefined when it has never been changed. The default lives in the code. */
export const getAppSetting = <T>(key: string): T | undefined => {
  const row = getDb()
    .prepare('SELECT value FROM app_settings WHERE key = ?')
    .get(key)
  return row && JSON.parse(String(row.value))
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
