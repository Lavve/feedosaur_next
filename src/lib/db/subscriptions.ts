import type { SQLOutputValue } from 'node:sqlite'
import { FAILING_AFTER_ERRORS, QUIET_AFTER_MS } from '@/constants/feeds'
import { DAY_MS, MINUTE_MS } from '@/constants/time'
import { removeAbandonedFeeds } from '@/lib/db/abandonedFeeds'
import { IS_UNREAD, IS_VISIBLE, JOIN_STATE } from '@/lib/db/articleSql'
import {
  getOrCreateCategory,
  setSubscriptionCategory,
  toCategoryLook,
} from '@/lib/db/categories'
import { getDb } from '@/lib/db/client'
import { solveEvents } from '@/lib/db/events'
import { forgetFeedIcon, getIconAddress, JOIN_ICON } from '@/lib/db/feedIcons'
import { filterFeedForUser } from '@/lib/db/filterMatches'
import { forgetFullArticles, getFullArticleError } from '@/lib/db/fullArticles'
import { isPluginEnabled } from '@/lib/db/plugins'
import { getUserSettings } from '@/lib/db/userSettings'
import type { CategoryLook } from '@/types/categories'
import type {
  ExportedFeed,
  FeedStatus,
  FeedToFetch,
  SubscriptionChanges,
  SubscriptionDetails,
  SubscriptionGroup,
} from '@/types/feeds'
import { hideCredentials } from '@/utils/urls'

/** A feed that has never worked is likely wrong, so it is shown at once. */
export const IS_FAILING = `(
  f.error_count >= ${FAILING_AFTER_ERRORS}
  OR (f.error_count > 0 AND f.last_article_at IS NULL)
)`

type NewSubscription = {
  url: string
  title: string
  customTitle: string | null
  category: string | null
  categoryLook?: CategoryLook
  hasFullArticles?: boolean
}

const getOrCreateFeed = (url: string, title: string) => {
  const db = getDb()
  db.prepare(
    `INSERT INTO feeds (url, title, created_at) VALUES (?, ?, ?)
     ON CONFLICT (url) DO NOTHING`
  ).run(url, title, Date.now())
  return Number(db.prepare('SELECT id FROM feeds WHERE url = ?').get(url)?.id)
}

const isSubscribedTo = (userId: number, feedId: number) =>
  getDb()
    .prepare('SELECT 1 FROM subscriptions WHERE user_id = ? AND feed_id = ?')
    .get(userId, feedId) !== undefined

import { getFeedSite } from '@/utils/feedSite'

const getUnreadFrom = (userId: number) =>
  Date.now() - getUserSettings(userId).newFeedUnreadDays * DAY_MS

const fetchSoon = (feedId: number) => {
  getDb()
    .prepare(
      'UPDATE feeds SET next_fetch_at = MIN(next_fetch_at, ?) WHERE id = ?'
    )
    .run(Date.now(), feedId)
}

/** Must run in a transaction. */
export const addSubscription = (
  userId: number,
  {
    url,
    title,
    customTitle,
    category,
    categoryLook,
    hasFullArticles,
  }: NewSubscription
): number | null => {
  const db = getDb()
  const now = Date.now()
  const feedId = getOrCreateFeed(url, title)
  if (isSubscribedTo(userId, feedId)) {
    return null
  }

  db.prepare(
    `INSERT INTO subscriptions
       (user_id, feed_id, category_id, title, full_text, unread_from, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    feedId,
    category ? getOrCreateCategory(userId, category, categoryLook) : null,
    customTitle,
    hasFullArticles ? 1 : 0,
    getUnreadFrom(userId),
    now
  )
  filterFeedForUser(feedId, userId)
  fetchSoon(feedId)
  return feedId
}

export const getSubscriptionId = (userId: number, feedId: number) => {
  const row = getDb()
    .prepare('SELECT id FROM subscriptions WHERE user_id = ? AND feed_id = ?')
    .get(userId, feedId)
  return row ? Number(row.id) : null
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
  if (row.paused_at !== null) {
    return 'paused'
  }
  if (row.is_failing === 1) {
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
         s.id, COALESCE(s.title, f.title) AS title,
         f.id AS feed_id, fic.changed_at AS icon_version, c.id AS category_id, c.name AS category, c.color, c.icon,
         s.paused_at, f.last_fetched_at, f.last_article_at,
         ${IS_FAILING} AS is_failing, f.error_code, f.failing_since, f.url, f.site_url, s.site_url AS custom_site_url,
         (SELECT COUNT(*) FROM articles a
          ${JOIN_STATE}
          WHERE a.feed_id = s.feed_id AND ${IS_VISIBLE} AND ${IS_UNREAD}
         ) AS unread_count
       FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       LEFT JOIN categories c ON c.id = s.category_id
       ${JOIN_ICON}
       WHERE s.user_id = :userId
       ORDER BY c.id IS NULL, c.name, title COLLATE NOCASE`
    )
    .all({ userId })

  const groups = new Map<SubscriptionGroup['category'], SubscriptionGroup>()
  for (const row of rows) {
    const category = row.category_id === null ? 'none' : Number(row.category_id)
    const group = groups.get(category) ?? {
      category,
      name: row.category === null ? null : String(row.category),
      ...toCategoryLook(row),
      subscriptions: [],
    }
    group.subscriptions.push({
      id: Number(row.id),
      title: String(row.title),
      feedUrl: hideCredentials(String(row.url)),
      siteUrl: getCustomSite(row) ?? getSiteFromFeed(row),
      icon: getIconAddress(row),
      status: getStatus(row, now),
      errorCode: row.error_code === null ? null : String(row.error_code),
      failingSince: toNumberOrNull(row.failing_since),
      lastArticleAt: toNumberOrNull(row.last_article_at),
      unreadCount: Number(row.unread_count),
    })
    groups.set(category, group)
  }
  return [...groups.values()]
}

const getSiteFromFeed = (row: Record<string, SQLOutputValue>) =>
  getFeedSite(
    row.site_url === null ? null : String(row.site_url),
    String(row.url)
  )

const getCustomSite = (row: Record<string, SQLOutputValue>) =>
  row.custom_site_url === null ? null : String(row.custom_site_url)

export const getFeedsToExport = (userId: number): ExportedFeed[] =>
  getDb()
    .prepare(
      `SELECT COALESCE(s.title, f.title) AS title, c.name AS category,
         f.url, f.site_url, s.site_url AS custom_site_url
       FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       LEFT JOIN categories c ON c.id = s.category_id
       WHERE s.user_id = ?
       ORDER BY c.id IS NULL, c.name, title COLLATE NOCASE`
    )
    .all(userId)
    .map(row => ({
      title: String(row.title),
      category: row.category === null ? null : String(row.category),
      feedUrl: String(row.url),
      siteUrl: getCustomSite(row) ?? getSiteFromFeed(row),
    }))

export const getSubscriptionSource = (
  userId: number,
  subscriptionId: number
) => {
  const row = getDb()
    .prepare(
      `SELECT COALESCE(s.title, f.title) AS title, f.url, f.site_url,
         s.site_url AS custom_site_url, s.paused_at
       FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ? AND s.id = ?`
    )
    .get(userId, subscriptionId)
  return row
    ? {
        title: String(row.title),
        siteUrl: getCustomSite(row) ?? getSiteFromFeed(row),
        isPaused: row.paused_at !== null,
      }
    : null
}

export const countFailingFeeds = (userId: number) => {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS count FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ? AND s.paused_at IS NULL AND ${IS_FAILING}`
    )
    .get(userId)
  return Number(row?.count)
}

export const countSubscriptions = (userId: number) =>
  Number(
    getDb()
      .prepare('SELECT count(*) AS count FROM subscriptions WHERE user_id = ?')
      .get(userId)?.count
  )

export const hasSubscriptions = (userId: number) =>
  getDb()
    .prepare('SELECT 1 FROM subscriptions WHERE user_id = ? LIMIT 1')
    .get(userId) !== undefined

export const getSubscriptionDetails = (
  userId: number,
  subscriptionId: number
): SubscriptionDetails | null => {
  const row = getDb()
    .prepare(
      `SELECT s.id, f.url, f.site_url, s.site_url AS custom_site_url,
         f.title AS feed_title, s.title, c.name AS category,
         s.interval_minutes, s.read_after_days, s.paused_at, s.full_text,
         s.feed_id
       FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       LEFT JOIN categories c ON c.id = s.category_id
       WHERE s.user_id = ? AND s.id = ?`
    )
    .get(userId, subscriptionId)
  return row
    ? {
        id: Number(row.id),
        url: String(row.url),
        feedSiteUrl: getSiteFromFeed(row),
        customSiteUrl: getCustomSite(row),
        feedTitle: String(row.feed_title),
        customTitle: row.title === null ? null : String(row.title),
        category: row.category === null ? null : String(row.category),
        intervalMinutes: toNumberOrNull(row.interval_minutes),
        readAfterDays: toNumberOrNull(row.read_after_days),
        isPaused: row.paused_at !== null,
        fullArticles: isPluginEnabled('full-articles')
          ? {
              isOn: row.full_text === 1,
              errorCode: getFullArticleError(Number(row.feed_id)),
            }
          : null,
      }
    : null
}

/** Must run in a transaction. */
export const setSubscriptionPaused = (
  userId: number,
  subscriptionId: number,
  isPaused: boolean
) => {
  const row = getDb()
    .prepare(
      `UPDATE subscriptions
       SET paused_at = CASE WHEN ? THEN COALESCE(paused_at, ?) END
       WHERE user_id = ? AND id = ?
       RETURNING feed_id`
    )
    .get(isPaused ? 1 : 0, Date.now(), userId, subscriptionId)
  if (row && isPaused) {
    solveEvents('feed', Number(row.feed_id), userId)
  } else if (row) {
    fetchSoon(Number(row.feed_id))
  }
  return row !== undefined
}

/** Must run in a transaction. */
export const changeSubscription = (
  userId: number,
  subscriptionId: number,
  {
    customTitle,
    customSiteUrl,
    category,
    categoryLook,
    intervalMinutes,
    readAfterDays,
    hasFullArticles,
  }: SubscriptionChanges
) => {
  const db = getDb()
  if (
    hasFullArticles &&
    db
      .prepare(
        'SELECT 1 FROM subscriptions WHERE user_id = ? AND id = ? AND full_text = 0'
      )
      .get(userId, subscriptionId)
  ) {
    forgetFullArticles(subscriptionId)
  }
  db.prepare(
    `UPDATE subscriptions SET title = ?, site_url = ?, interval_minutes = ?,
       read_after_days = ?, full_text = COALESCE(?, full_text)
     WHERE user_id = ? AND id = ?`
  ).run(
    customTitle,
    customSiteUrl,
    intervalMinutes,
    readAfterDays,
    hasFullArticles === null ? null : Number(hasFullArticles),
    userId,
    subscriptionId
  )
  setSubscriptionCategory(
    userId,
    subscriptionId,
    category ? getOrCreateCategory(userId, category, categoryLook) : null
  )
  if (intervalMinutes !== null) {
    // Otherwise a shorter interval would not start until the next fetch
    db.prepare(
      `UPDATE feeds
       SET next_fetch_at = MIN(next_fetch_at, last_fetched_at + ?)
       WHERE error_count = 0 AND last_fetched_at IS NOT NULL
         AND id = (SELECT feed_id FROM subscriptions WHERE id = ?)`
    ).run(intervalMinutes * MINUTE_MS, subscriptionId)
  }
}

/** Must run in a transaction. */
export const moveSubscription = (
  userId: number,
  subscriptionId: number,
  { id: feedId }: FeedToFetch,
  { url, title }: { url: string; title: string }
) => {
  const db = getDb()
  const existing = db.prepare('SELECT id FROM feeds WHERE url = ?').get(url)
  const isShared = db
    .prepare('SELECT 1 FROM subscriptions WHERE feed_id = ? AND id <> ?')
    .get(feedId, subscriptionId)
  if (!existing && !isShared) {
    db.prepare(
      `UPDATE feeds SET url = ?, etag = NULL, last_modified = NULL,
         next_fetch_at = 0
       WHERE id = ?`
    ).run(url, feedId)
    forgetFeedIcon(feedId)
    return true
  }
  const newFeedId = getOrCreateFeed(url, title)
  if (isSubscribedTo(userId, newFeedId)) {
    return false
  }
  db.prepare(
    `UPDATE subscriptions SET feed_id = ?, unread_from = ?
     WHERE user_id = ? AND id = ?`
  ).run(newFeedId, getUnreadFrom(userId), userId, subscriptionId)
  solveEvents('feed', feedId, userId)
  filterFeedForUser(newFeedId, userId)
  fetchSoon(newFeedId)
  removeAbandonedFeeds()
  return true
}

/** Must run in a transaction. */
export const removeSubscription = (userId: number, subscriptionId: number) => {
  const row = getDb()
    .prepare(
      `DELETE FROM subscriptions WHERE user_id = ? AND id = ?
       RETURNING feed_id`
    )
    .get(userId, subscriptionId)
  if (row) {
    solveEvents('feed', Number(row.feed_id), userId)
  }
  removeAbandonedFeeds()
}
