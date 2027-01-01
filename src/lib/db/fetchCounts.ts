import { DAY_MS, HOUR_MS } from '@/constants/time'
import { getDb } from '@/lib/db/client'
import type { FetchCounts } from '@/types/statistics'

const getFirstHour = (now: number) => now - (now % HOUR_MS) - DAY_MS + HOUR_MS

export const countFetch = (
  result: 'new' | 'nothingNew' | 'failed',
  now = Date.now()
) => {
  const db = getDb()
  db.prepare(
    `INSERT INTO fetch_counts (hour, fetched, with_new, failed)
     VALUES (:hour, 1, :withNew, :failed)
     ON CONFLICT (hour) DO UPDATE SET
       fetched = fetched + 1,
       with_new = with_new + excluded.with_new,
       failed = failed + excluded.failed`
  ).run({
    hour: now - (now % HOUR_MS),
    withNew: Number(result === 'new'),
    failed: Number(result === 'failed'),
  })
  db.prepare('DELETE FROM fetch_counts WHERE hour < ?').run(getFirstHour(now))
}

export const getFetchCounts = (now = Date.now()): FetchCounts => {
  const row = getDb()
    .prepare(
      `SELECT SUM(fetched) AS fetched, SUM(with_new) AS with_new,
         SUM(failed) AS failed
       FROM fetch_counts WHERE hour >= ?`
    )
    .get(getFirstHour(now))
  return {
    fetched: Number(row?.fetched),
    withNew: Number(row?.with_new),
    failed: Number(row?.failed),
  }
}
