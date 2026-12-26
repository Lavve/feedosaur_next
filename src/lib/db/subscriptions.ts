import { QUIET_AFTER_MS } from '@/constants/feeds'
import { IS_UNREAD, IS_VISIBLE, JOIN_STATE } from '@/lib/db/articleSql'
import { getOrCreateCategory } from '@/lib/db/categories'
import { getDb } from '@/lib/db/client'
import { getUserSettings } from '@/lib/db/userSettings'
import type { FeedStatus, FeedToFetch, SubscriptionGroup } from '@/types/feeds'

const DAY_MS = 24 * 60 * 60 * 1000

type NewSubscription = {
  url: string
  /** Shown until the feed has been fetched. */
  title: string
  /** The name that the user has given the feed. */
  customTitle: string | null
  category: string | null
}

/**
 * Creates the feed when nobody else has it. Returns the id of the feed, or
 * null when the user already subscribes to it. Must run in a transaction.
 */
export const addSubscription = (
  userId: number,
  { url, title, customTitle, category }: NewSubscription
): number | null => {
  const db = getDb()
  const now = Date.now()
  db.prepare(
    `INSERT INTO feeds (url, title, created_at) VALUES (?, ?, ?)
     ON CONFLICT (url) DO NOTHING`
  ).run(url, title, now)
  const feedId = Number(
    db.prepare('SELECT id FROM feeds WHERE url = ?').get(url)?.id
  )
  const isSubscribed = db
    .prepare('SELECT 1 FROM subscriptions WHERE user_id = ? AND feed_id = ?')
    .get(userId, feedId)
  if (isSubscribed) {
    return null
  }

  const { newFeedUnreadDays } = getUserSettings(userId)
  db.prepare(
    `INSERT INTO subscriptions
       (user_id, feed_id, category_id, title, unread_from, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    feedId,
    category ? getOrCreateCategory(userId, category) : null,
    customTitle,
    now - newFeedUnreadDays * DAY_MS,
    now
  )
  // It may have rested without subscribers, so it is fetched soon
  db.prepare(
    'UPDATE feeds SET next_fetch_at = MIN(next_fetch_at, ?) WHERE id = ?'
  ).run(now, feedId)
  return feedId
}

export const getSubscribedUrls = (userId: number) =>
  new Set(
    getDb()
      .prepare(
        `SELECT f.url FROM subscriptions s
         JOIN feeds f ON f.id = s.feed_id
         WHERE s.user_id = ?`
      )
      .all(userId)
      .map(row => String(row.url))
  )

/** The feed behind a subscription, if it belongs to the user. */
export const getSubscribedFeed = (
  userId: number,
  subscriptionId: number
): FeedToFetch | null => {
  const row = getDb()
    .prepare(
      `SELECT f.id, f.url, f.error_count FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ? AND s.id = ?`
    )
    .get(userId, subscriptionId)
  return row
    ? {
        id: Number(row.id),
        url: String(row.url),
        etag: null,
        lastModified: null,
        errorCount: Number(row.error_count),
      }
    : null
}

const getStatus = (row: Record<string, unknown>, now: number): FeedStatus => {
  if (Number(row.error_count) > 0) {
    return 'failing'
  }
  if (row.last_fetched_at === null) {
    return 'waiting'
  }
  return row.last_article_at !== null &&
    now - Number(row.last_article_at) > QUIET_AFTER_MS
    ? 'quiet'
    : 'ok'
}

const toNumberOrNull = (value: unknown) =>
  value === null ? null : Number(value)

export const getSubscriptionGroups = (userId: number): SubscriptionGroup[] => {
  const now = Date.now()
  const rows = getDb()
    .prepare(
      `SELECT
         s.id, COALESCE(s.title, f.title) AS title, c.id AS category_id, c.name AS category,
         f.last_fetched_at, f.last_article_at,
         f.error_count, f.error_message, f.failing_since,
         (SELECT COUNT(*) FROM articles a
          ${JOIN_STATE}
          WHERE a.feed_id = s.feed_id AND ${IS_VISIBLE} AND ${IS_UNREAD}
         ) AS unread_count
       FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       LEFT JOIN categories c ON c.id = s.category_id
       WHERE s.user_id = :userId
       ORDER BY c.id IS NULL, c.position, c.name, s.position, title COLLATE NOCASE`
    )
    .all({ userId })

  const groups = new Map<SubscriptionGroup['category'], SubscriptionGroup>()
  for (const row of rows) {
    const category = row.category_id === null ? 'none' : Number(row.category_id)
    const group = groups.get(category) ?? {
      category,
      name: row.category === null ? null : String(row.category),
      subscriptions: [],
    }
    group.subscriptions.push({
      id: Number(row.id),
      title: String(row.title),
      status: getStatus(row, now),
      errorMessage:
        row.error_message === null ? null : String(row.error_message),
      failingSince: toNumberOrNull(row.failing_since),
      lastArticleAt: toNumberOrNull(row.last_article_at),
      unreadCount: Number(row.unread_count),
    })
    groups.set(category, group)
  }
  return [...groups.values()]
}

/** Null when the subscription does not belong to the user. */
export const getSubscriptionTitle = (
  userId: number,
  subscriptionId: number
) => {
  const row = getDb()
    .prepare(
      `SELECT COALESCE(s.title, f.title) AS title FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ? AND s.id = ?`
    )
    .get(userId, subscriptionId)
  return row ? String(row.title) : null
}

export const countFailingFeeds = (userId: number) => {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS count FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ? AND f.error_count > 0`
    )
    .get(userId)
  return Number(row?.count)
}

export const hasSubscriptions = (userId: number) =>
  getDb()
    .prepare('SELECT 1 FROM subscriptions WHERE user_id = ? LIMIT 1')
    .get(userId) !== undefined
