import type { SQLOutputValue } from 'node:sqlite'
import {
  ARTICLE_FREQUENCIES,
  ARTICLES_WAIT_MS,
  FAILURES_WAIT_MS,
} from '@/constants/notifications'
import { FROM_SUBSCRIBED, IS_UNREAD, IS_VISIBLE } from '@/lib/db/articleSql'
import { getDb } from '@/lib/db/client'
import { findUnreadEvents } from '@/lib/db/events'
import { isFeatureOn } from '@/lib/db/features'
import { readConditions } from '@/lib/db/filterConditions'
import { notifyUser } from '@/lib/db/notificationDeliveries'
import { dropArticles, getTemplate } from '@/lib/db/notificationTemplates'
import type { FilterMatch } from '@/types/filters'
import type {
  ArticleFrequency,
  EventDetails,
  FilterDetails,
  NotificationTemplate,
  NotifiedArticle,
} from '@/types/notifications'
import { getFilterName } from '@/utils/filterName'
import { hideCredentials } from '@/utils/urls'

type FoundArticles = { details: FilterDetails; templateIds: number[] }

const toArticle = (row: Record<string, SQLOutputValue>): NotifiedArticle => ({
  title: String(row.title),
  url: row.url === null ? null : String(row.url),
  feed: String(row.feed_title),
  category: row.category === null ? null : String(row.category),
  date: Number(row.sort_at),
})

export const queueMatches = (matches: FilterMatch[]) => {
  if (!isFeatureOn('notifications')) {
    return
  }
  const insert = getDb().prepare(
    `INSERT INTO notification_matches (filter_id, article_id) VALUES (?, ?)
     ON CONFLICT DO NOTHING`
  )
  for (const { filterId, articleId } of matches) {
    insert.run(filterId, articleId)
  }
}

export const hasMatches = () =>
  getDb().prepare('SELECT 1 FROM notification_matches LIMIT 1').get() !==
  undefined

/** Another filter may hide the article, so this is asked when all have run. */
const getFoundArticles = (userId: number) => {
  const rows = getDb()
    .prepare(
      `SELECT mine.id AS filter_id, mine.name, mine.conditions,
         (SELECT json_group_array(template_id) FROM filter_templates
          WHERE filter_id = mine.id) AS template_ids,
         a.title, a.url, a.sort_at, COALESCE(s.title, f.title) AS feed_title,
         c.name AS category
       FROM notification_matches nm
       JOIN filters mine ON mine.id = nm.filter_id
       JOIN articles a ON a.id = nm.article_id
       JOIN feeds f ON f.id = a.feed_id
       JOIN subscriptions s ON s.feed_id = a.feed_id AND s.user_id = mine.user_id
       LEFT JOIN categories c ON c.id = s.category_id
       WHERE mine.user_id = :userId AND mine.enabled = 1 AND mine.notifies = 1
         AND a.sort_at >= s.unread_from AND ${IS_VISIBLE}
       ORDER BY mine.id, a.sort_at DESC, a.id DESC`
    )
    .all({ userId })
  const filters = new Map<number, FoundArticles>()
  for (const row of rows) {
    const id = Number(row.filter_id)
    const found: FoundArticles = filters.get(id) ?? {
      details: {
        event: 'filter',
        filterName: getFilterName(
          String(row.name ?? ''),
          readConditions(row.conditions)
        ),
        articles: [],
      },
      templateIds: JSON.parse(String(row.template_ids)),
    }
    found.details.articles.push(toArticle(row))
    filters.set(id, found)
  }
  return [...filters.values()]
}

/** Must run in a transaction. One message for each filter and template. */
export const notifyAboutMatches = () => {
  const db = getDb()
  const users = db
    .prepare(
      `SELECT DISTINCT u.id FROM notification_matches nm
       JOIN filters fi ON fi.id = nm.filter_id
       JOIN users u ON u.id = fi.user_id
       WHERE u.disabled_at IS NULL`
    )
    .all()
  for (const { id } of users) {
    notifyUser(Number(id), getFoundArticles(Number(id)))
  }
  db.exec('DELETE FROM notification_matches')
}

/** Only for the templates that want to know about all new articles. */
export const queueArticles = (articleIds: Iterable<number>) => {
  if (!isFeatureOn('notifications')) {
    return
  }
  const insert = getDb().prepare(
    `INSERT INTO notification_template_articles
       (template_id, article_id, created_at)
     SELECT t.id, a.id, :now FROM articles a
     JOIN subscriptions s ON s.feed_id = a.feed_id
     JOIN users u ON u.id = s.user_id
     JOIN notification_templates t ON t.user_id = u.id
     WHERE a.id = :id AND t.event = 'article' AND t.enabled = 1
       AND u.disabled_at IS NULL
     ON CONFLICT DO NOTHING`
  )
  const now = Date.now()
  for (const id of articleIds) {
    insert.run({ id, now })
  }
}

const getDueTemplates = () => {
  const now = Date.now()
  return getDb()
    .prepare(
      `SELECT t.id, t.user_id, t.frequency, t.notified_at
       FROM notification_templates t
       JOIN users u ON u.id = t.user_id
       WHERE t.event = 'article' AND t.enabled = 1 AND u.disabled_at IS NULL
         AND EXISTS (
           SELECT 1 FROM notification_template_articles ta
           WHERE ta.template_id = t.id AND ta.created_at <= ?
         )`
    )
    .all(now - ARTICLES_WAIT_MS)
    .filter(
      ({ frequency, notified_at }) =>
        Number(notified_at) +
          ARTICLE_FREQUENCIES[frequency as ArticleFrequency] <=
        now
    )
    .map(row => ({ id: Number(row.id), userId: Number(row.user_id) }))
}

export const hasDueArticles = () => getDueTemplates().length > 0

const isFrom = (
  { source, subscriptionIds, categoryIds }: NotificationTemplate,
  row: Record<string, SQLOutputValue>
) =>
  source === 'all' ||
  (source === 'feeds'
    ? subscriptionIds.includes(Number(row.subscription_id))
    : row.category_id !== null && categoryIds.includes(Number(row.category_id)))

/** Must run in a transaction. What has been read while it waited is left out. */
export const notifyAboutArticles = () => {
  const findArticles = getDb().prepare(
    `SELECT a.title, a.url, a.sort_at, COALESCE(s.title, f.title) AS feed_title,
       s.id AS subscription_id, s.category_id, c.name AS category
     ${FROM_SUBSCRIBED}
     JOIN notification_template_articles ta
       ON ta.article_id = a.id AND ta.template_id = :templateId
     LEFT JOIN categories c ON c.id = s.category_id
     WHERE a.sort_at >= s.unread_from AND ${IS_VISIBLE} AND ${IS_UNREAD}
     ORDER BY a.sort_at DESC, a.id DESC`
  )
  for (const { id, userId } of getDueTemplates()) {
    const template = getTemplate(userId, id)
    const articles = findArticles
      .all({ userId, templateId: id })
      .filter(row => template && isFrom(template, row))
      .map(toArticle)
    if (articles.length > 0) {
      notifyUser(userId, [
        { details: { event: 'article', articles }, templateIds: [id] },
      ])
    }
    dropArticles(id)
  }
}

export const queueFailure = (feedId: number) => {
  if (!isFeatureOn('notifications')) {
    return
  }
  getDb()
    .prepare(
      `INSERT INTO notification_failures (feed_id, created_at) VALUES (?, ?)
       ON CONFLICT DO NOTHING`
    )
    .run(feedId, Date.now())
}

export const hasDueFailures = () =>
  getDb()
    .prepare('SELECT 1 FROM notification_failures WHERE created_at <= ?')
    .get(Date.now() - FAILURES_WAIT_MS) !== undefined

/** Must run in a transaction. A feed that works again is left out. */
export const notifyAboutFailures = () => {
  const db = getDb()
  const rows = db
    .prepare(
      `SELECT s.user_id, f.id, COALESCE(s.title, f.title) AS title, f.url,
         f.error_code
       FROM notification_failures nf
       JOIN feeds f ON f.id = nf.feed_id
       JOIN subscriptions s ON s.feed_id = f.id AND s.paused_at IS NULL
       JOIN users u ON u.id = s.user_id
       WHERE f.error_count > 0 AND u.disabled_at IS NULL
       ORDER BY s.user_id, title COLLATE NOCASE`
    )
    .all()
  const users = Map.groupBy(rows, row => Number(row.user_id))
  for (const [userId, feeds] of users) {
    const details: EventDetails = {
      event: 'feed',
      feeds: feeds.map(({ title, url, error_code }) => ({
        title: String(title),
        url: hideCredentials(String(url)),
        errorCode: error_code === null ? null : String(error_code),
      })),
    }
    const eventIds = findUnreadEvents(
      userId,
      'feed',
      feeds.map(({ id }) => Number(id))
    )
    notifyUser(userId, [{ details, templateIds: null, eventIds }])
  }
  db.exec('DELETE FROM notification_failures')
}
