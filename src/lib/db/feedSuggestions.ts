import {
  SITE_CHECK_INTERVAL_MS,
  SITES_CHECKED_PER_RUN,
  SUGGESTIONS_INTERVAL_MS,
} from '@/constants/suggestions'
import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { getDb } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import type {
  FeedSuggestion,
  HiddenSuggestion,
  LinkedSite,
} from '@/types/suggestions'
import {
  findSuggestedSites,
  getHost,
  getLinkedHosts,
  isSameSite,
} from '@/utils/linkedSites'

const LAST_RUN_KEY = 'suggestions.lastRunAt'

export const areSuggestionsDue = () =>
  Date.now() - (getAppSetting<number>(LAST_RUN_KEY) ?? 0) >=
  SUGGESTIONS_INTERVAL_MS

export const saveSuggestionsTime = () => setAppSetting(LAST_RUN_KEY, Date.now())

export const getFeedIds = () =>
  getDb()
    .prepare('SELECT DISTINCT feed_id FROM subscriptions')
    .all()
    .map(row => Number(row.feed_id))

/** How many articles of a feed link to each of the other sites. */
export const countLinks = (feedId: number) => {
  const counts = new Map<string, number>()
  const articles = getDb()
    .prepare(
      `SELECT url, COALESCE(full_html, content_html) AS html
       FROM articles WHERE feed_id = ?`
    )
    .iterate(feedId)
  for (const { url, html } of articles) {
    const own = getHost(url === null ? null : String(url))
    for (const host of getLinkedHosts(String(html ?? ''))) {
      if (own === null || !isSameSite(host, own)) {
        counts.set(host, (counts.get(host) ?? 0) + 1)
      }
    }
  }
  return counts
}

const getFollowedFeeds = (userId: number) =>
  getDb()
    .prepare(
      `SELECT f.id, f.url, f.site_url FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ?`
    )
    .all(userId)
    .map(row => ({
      id: Number(row.id),
      url: String(row.url),
      siteUrl: row.site_url === null ? null : String(row.site_url),
    }))

const getHosts = (feeds: ReturnType<typeof getFollowedFeeds>) =>
  feeds.flatMap(({ url, siteUrl }) =>
    [getHost(url), getHost(siteUrl)].filter(host => host !== null)
  )

/** Must run in a transaction. */
export const saveSuggestions = (links: Map<number, Map<string, number>>) => {
  const db = getDb()
  const insert = db.prepare(
    `INSERT INTO feed_suggestions (user_id, host, feed_count, article_count)
     VALUES (?, ?, ?, ?)`
  )
  db.exec('DELETE FROM feed_suggestions')
  const users = db.prepare('SELECT id FROM users WHERE disabled_at IS NULL')
  for (const user of users.all()) {
    const userId = Number(user.id)
    const feeds = getFollowedFeeds(userId)
    const sites = findSuggestedSites(
      feeds.flatMap(({ id }) => links.get(id) ?? []),
      getHosts(feeds)
    )
    for (const { host, feedCount, articleCount } of sites) {
      insert.run(userId, host, feedCount, articleCount)
    }
  }
  db.prepare(
    `DELETE FROM checked_sites WHERE next_check_at <= ?
       AND host NOT IN (SELECT host FROM feed_suggestions)`
  ).run(Date.now())
}

/** The best ones of every user first, whoever has the most feeds. */
export const getSitesToCheck = () =>
  getDb()
    .prepare(
      `SELECT host FROM (
         SELECT s.host, ROW_NUMBER() OVER (
           PARTITION BY s.user_id
           ORDER BY s.feed_count DESC, s.article_count DESC, s.host
         ) AS place
         FROM feed_suggestions s
         LEFT JOIN checked_sites c ON c.host = s.host
         WHERE (c.host IS NULL OR c.next_check_at <= ?)
           AND NOT EXISTS (SELECT 1 FROM hidden_suggestions h
                           WHERE h.user_id = s.user_id AND h.host = s.host)
       )
       GROUP BY host ORDER BY MIN(place), host LIMIT ?`
    )
    .all(Date.now(), SITES_CHECKED_PER_RUN)
    .map(row => String(row.host))

export const saveCheckedSite = (
  host: string,
  feed: { url: string; title: string } | null,
  nextCheckMs = SITE_CHECK_INTERVAL_MS
) => {
  getDb()
    .prepare(
      `INSERT OR REPLACE INTO checked_sites
         (host, feed_url, title, next_check_at)
       VALUES (?, ?, ?, ?)`
    )
    .run(host, feed?.url ?? null, feed?.title ?? null, Date.now() + nextCheckMs)
}

export const getFeedSuggestions = (userId: number): FeedSuggestion[] => {
  const followed = getFollowedFeeds(userId)
  const hosts = getHosts(followed)
  const shownUrls = new Set(followed.map(({ url }) => url))
  const rows = getDb()
    .prepare(
      `SELECT s.host, s.feed_count, s.article_count, c.feed_url, c.title,
         EXISTS (SELECT 1 FROM seen_suggestions v
                 WHERE v.user_id = s.user_id AND v.host = s.host) AS is_seen
       FROM feed_suggestions s
       JOIN checked_sites c ON c.host = s.host AND c.feed_url IS NOT NULL
       WHERE s.user_id = :userId
         AND NOT EXISTS (SELECT 1 FROM hidden_suggestions h
                         WHERE h.user_id = :userId AND h.host = s.host)
       ORDER BY s.feed_count DESC, s.article_count DESC, s.host`
    )
    .all({ userId })
  const suggestions: FeedSuggestion[] = []
  for (const row of rows) {
    const host = String(row.host)
    const feedUrl = String(row.feed_url)
    // The user may have added a feed since the sites were counted
    if (shownUrls.has(feedUrl) || hosts.some(own => isSameSite(host, own))) {
      continue
    }
    shownUrls.add(feedUrl)
    suggestions.push({
      host,
      feedUrl,
      title: String(row.title),
      feedCount: Number(row.feed_count),
      articleCount: Number(row.article_count),
      isNew: row.is_seen === 0,
    })
  }
  return suggestions
}

export const getNewSuggestions = (userId: number) =>
  isFeatureOn('feedSuggestions')
    ? getFeedSuggestions(userId).filter(({ isNew }) => isNew)
    : []

export const saveSuggestionsSeen = (userId: number) => {
  const insert = getDb().prepare(
    'INSERT OR IGNORE INTO seen_suggestions (user_id, host) VALUES (?, ?)'
  )
  for (const { host } of getNewSuggestions(userId)) {
    insert.run(userId, host)
  }
}

export const countHiddenSuggestions = (userId: number) =>
  Number(
    getDb()
      .prepare(
        'SELECT COUNT(*) AS count FROM hidden_suggestions WHERE user_id = ?'
      )
      .get(userId)?.count
  )

/** Only what has been suggested, also if the articles no longer link there. */
export const hideSuggestion = (userId: number, host: LinkedSite['host']) => {
  getDb()
    .prepare(
      `INSERT OR IGNORE INTO hidden_suggestions (user_id, host)
       SELECT user_id, host FROM feed_suggestions
       WHERE user_id = :userId AND host = :host
       UNION
       SELECT user_id, host FROM seen_suggestions
       WHERE user_id = :userId AND host = :host`
    )
    .run({ userId, host })
}

export const showSuggestionAgain = (
  userId: number,
  host: LinkedSite['host']
) => {
  const db = getDb()
  // Not new when it comes back, and can be hidden again with undo
  db.prepare(
    `INSERT OR IGNORE INTO seen_suggestions (user_id, host)
     SELECT user_id, host FROM hidden_suggestions
     WHERE user_id = ? AND host = ?`
  ).run(userId, host)
  db.prepare(
    'DELETE FROM hidden_suggestions WHERE user_id = ? AND host = ?'
  ).run(userId, host)
}

export const getHiddenSuggestions = (userId: number): HiddenSuggestion[] =>
  getDb()
    .prepare(
      `SELECT h.host, c.title FROM hidden_suggestions h
       LEFT JOIN checked_sites c ON c.host = h.host
       WHERE h.user_id = ?
       ORDER BY COALESCE(c.title, h.host) COLLATE NOCASE, h.host`
    )
    .all(userId)
    .map(row => ({
      host: String(row.host),
      title: row.title === null ? null : String(row.title),
    }))
