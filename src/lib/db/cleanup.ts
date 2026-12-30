import {
  CLEANUP_BATCH_SIZE,
  CLEANUP_INTERVAL_MS,
  DEFAULT_CLEANUP_SETTINGS,
} from '@/constants/cleanup'
import { DAY_MS } from '@/constants/time'
import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { IS_UNREAD, IS_VISIBLE, JOIN_STATE } from '@/lib/db/articleSql'
import { getDb, transaction } from '@/lib/db/client'
import type { CleanupSettings } from '@/types/cleanup'

const SETTINGS_KEY = 'cleanup'
const LAST_CLEANUP_KEY = 'cleanup.lastRunAt'

type ArticleLimits = Omit<CleanupSettings, 'keptBackups'>

export const getCleanupSettings = (): CleanupSettings => ({
  ...DEFAULT_CLEANUP_SETTINGS,
  ...getAppSetting<Partial<CleanupSettings>>(SETTINGS_KEY),
})

export const saveCleanupSettings = (changes: Partial<CleanupSettings>) =>
  setAppSetting(SETTINGS_KEY, { ...getCleanupSettings(), ...changes })

export const getCleanupTime = () => getAppSetting<number>(LAST_CLEANUP_KEY)

export const isCleanupDue = () =>
  Date.now() - (getCleanupTime() ?? 0) >= CLEANUP_INTERVAL_MS

export const saveCleanupTime = () => setAppSetting(LAST_CLEANUP_KEY, Date.now())

const forSubscriber = (sql: string) => sql.replaceAll(':userId', 's.user_id')

const SOMEONE_HAS_IT_UNREAD = `EXISTS (
  SELECT 1 FROM subscriptions s
  ${forSubscriber(JOIN_STATE)}
  WHERE s.feed_id = a.feed_id
    AND ${forSubscriber(IS_VISIBLE)} AND ${forSubscriber(IS_UNREAD)}
)`

/**
 * A limit is null when the articles should never be removed, and a comparison
 * with null is never true. The age counts from when the article came in, not
 * from its date, or a new feed would lose its older articles the same day.
 */
const FROM_OLD = `FROM articles a
WHERE a.first_seen_at < max(ifnull(:readBefore, 0), ifnull(:unreadBefore, 0))
  AND NOT EXISTS (
    SELECT 1 FROM article_states kept
    WHERE kept.article_id = a.id AND (
      kept.saved_at IS NOT NULL
      OR (kept.is_read = 1
          AND (:readBefore IS NULL OR kept.read_at >= :readBefore))
    )
  )
  AND a.first_seen_at < CASE
    WHEN ${SOMEONE_HAS_IT_UNREAD} THEN :unreadBefore
    ELSE :readBefore
  END`

const toLimit = (days: number | null, now: number) =>
  days === null ? null : now - days * DAY_MS

const toLimits = ({ readDays, unreadDays }: ArticleLimits, now: number) => ({
  readBefore: toLimit(readDays, now),
  unreadBefore: toLimit(unreadDays, now),
})

export const countOldArticles = (settings: ArticleLimits) =>
  Number(
    getDb()
      .prepare(`SELECT count(*) AS count ${FROM_OLD}`)
      .get(toLimits(settings, Date.now()))?.count
  )

export const removeOldArticles = (settings: ArticleLimits, afterId: number) =>
  transaction(() => {
    const db = getDb()
    const now = Date.now()
    const ids = db
      .prepare(
        `SELECT a.id ${FROM_OLD} AND a.id > :afterId ORDER BY a.id LIMIT :limit`
      )
      .all({
        afterId,
        ...toLimits(settings, now),
        limit: CLEANUP_BATCH_SIZE,
      })
      .map(row => Number(row.id))
    // Otherwise the article would come back as new if the feed still lists it
    const remember = db.prepare(
      `INSERT INTO removed_articles (feed_id, guid, last_seen_at)
       SELECT feed_id, guid, ? FROM articles WHERE id = ?
       ON CONFLICT (feed_id, guid) DO UPDATE SET
         last_seen_at = excluded.last_seen_at`
    )
    const remove = db.prepare('DELETE FROM articles WHERE id = ?')
    for (const id of ids) {
      remember.run(now, id)
      remove.run(id)
    }
    const lastId = ids.at(-1)
    return lastId === undefined ? null : { lastId, count: ids.length }
  })
