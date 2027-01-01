import type { SQLOutputValue } from 'node:sqlite'
import { QUIET_AFTER_MS } from '@/constants/feeds'
import {
  BUSIEST_FEEDS,
  QUEUE_SHOWN_AFTER_MS,
  STATISTICS_DAYS,
} from '@/constants/statistics'
import { DAY_MS } from '@/constants/time'
import { getDb } from '@/lib/db/client'
import { getIconAddress, JOIN_ICON } from '@/lib/db/feedIcons'
import { IS_FAILING } from '@/lib/db/subscriptions'
import type {
  BusyFeedInStatistics,
  DayCount,
  FailingFeedInStatistics,
  FeedInStatistics,
  FeedQueue,
  QuietFeedInStatistics,
} from '@/types/statistics'
import { getServerDay } from '@/utils/getServerDay'

const IS_RUNNING = `EXISTS (
  SELECT 1 FROM subscriptions running
  WHERE running.feed_id = f.id AND running.paused_at IS NULL
)`
const IS_QUIET = `(NOT ${IS_FAILING} AND f.last_article_at < :quietBefore)`

const COLUMNS = `f.id AS feed_id, COALESCE(own.title, f.title) AS title,
  own.id AS subscription_id, fic.changed_at AS icon_version`
const JOINS = `LEFT JOIN subscriptions own
    ON own.feed_id = f.id AND own.user_id = :userId
  ${JOIN_ICON}`

/** A feed without a name has its address, which may hold a key of its user. */
const toTitle = (title: string) =>
  /^https?:/i.test(title) && URL.canParse(title)
    ? new URL(title).hostname
    : title

const toFeed = (row: Record<string, SQLOutputValue>): FeedInStatistics => {
  const isFollowed = row.subscription_id !== null
  return {
    id: Number(row.feed_id),
    title: toTitle(String(row.title)),
    icon: isFollowed ? getIconAddress(row) : null,
    subscriptionId: isFollowed ? Number(row.subscription_id) : null,
  }
}

export const getArticlesPerDay = (now = Date.now()): DayCount[] => {
  const first = getServerDay(now) - (STATISTICS_DAYS - 1) * DAY_MS
  const counts = new Map(
    getDb()
      .prepare('SELECT day, count FROM article_counts WHERE day >= ?')
      .all(first)
      .map(row => [Number(row.day), Number(row.count)])
  )
  return Array.from({ length: STATISTICS_DAYS }, (_, index) => {
    const day = first + index * DAY_MS
    return { day, count: counts.get(day) ?? 0 }
  })
}

export const countFeeds = () => {
  const row = getDb()
    .prepare(
      `SELECT SUM(NOT is_running) AS paused,
         SUM(is_running AND is_failing) AS failing,
         SUM(is_running AND NOT is_failing) AS working
       FROM (SELECT ${IS_RUNNING} AS is_running, ${IS_FAILING} AS is_failing
             FROM feeds f WHERE EXISTS (
               SELECT 1 FROM subscriptions s WHERE s.feed_id = f.id))`
    )
    .get()
  return {
    failing: Number(row?.failing),
    working: Number(row?.working),
    paused: Number(row?.paused),
  }
}

/** Zero means as soon as possible, and does not tell since when. */
export const getFeedQueue = (now = Date.now()): FeedQueue => {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS count, MIN(next_fetch_at) AS oldest
       FROM feeds f
       WHERE next_fetch_at > 0 AND next_fetch_at <= ? AND ${IS_RUNNING}`
    )
    .get(now - QUEUE_SHOWN_AFTER_MS)
  return {
    count: Number(row?.count),
    longestMs: now - Number(row?.oldest ?? now),
  }
}

export const getFailingFeeds = (userId: number): FailingFeedInStatistics[] =>
  getDb()
    .prepare(
      `SELECT ${COLUMNS}, f.error_code, f.failing_since
       FROM feeds f ${JOINS}
       WHERE ${IS_RUNNING} AND ${IS_FAILING}
       ORDER BY f.failing_since`
    )
    .all({ userId })
    .map(row => ({
      ...toFeed(row),
      errorCode: row.error_code === null ? null : String(row.error_code),
      failingSince:
        row.failing_since === null ? null : Number(row.failing_since),
    }))

export const getQuietFeeds = (userId: number): QuietFeedInStatistics[] =>
  getDb()
    .prepare(
      `SELECT ${COLUMNS}, f.last_article_at
       FROM feeds f ${JOINS}
       WHERE ${IS_RUNNING} AND ${IS_QUIET}
       ORDER BY f.last_article_at`
    )
    .all({ userId, quietBefore: Date.now() - QUIET_AFTER_MS })
    .map(row => ({
      ...toFeed(row),
      lastArticleAt: Number(row.last_article_at),
    }))

export const getBusiestFeeds = (userId: number): BusyFeedInStatistics[] =>
  getDb()
    .prepare(
      `SELECT ${COLUMNS}, busy.count, busy.total
       FROM (SELECT feed_id, COUNT(*) AS count,
               SUM(COUNT(*)) OVER () AS total
             FROM articles WHERE sort_at > :since
             GROUP BY feed_id ORDER BY count DESC LIMIT :limit) busy
       JOIN feeds f ON f.id = busy.feed_id ${JOINS}
       ORDER BY busy.count DESC`
    )
    .all({
      userId,
      limit: BUSIEST_FEEDS,
      since: Date.now() - STATISTICS_DAYS * DAY_MS,
    })
    .map(row => ({
      ...toFeed(row),
      count: Number(row.count),
      share: Number(row.count) / Number(row.total),
    }))
