import type { SQLOutputValue } from 'node:sqlite'
import { ARTICLES_WAIT_MS, FAILURES_WAIT_MS } from '@/constants/notifications'
import { FROM_SUBSCRIBED, IS_UNREAD, IS_VISIBLE } from '@/lib/db/articleSql'
import { getDb } from '@/lib/db/client'
import { notifyUser } from '@/lib/db/notificationDeliveries'
import { getTemplates } from '@/lib/db/notificationTemplates'
import type { FilterCondition, FilterMatch } from '@/types/filters'
import type {
  EventDetails,
  FilterDetails,
  Notice,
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
          JSON.parse(String(row.conditions)) as FilterCondition[]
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

/** Only when somebody wants to know about all new articles. */
export const queueArticles = (articleIds: Iterable<number>) => {
  const db = getDb()
  const isWanted = db
    .prepare(
      `SELECT 1 FROM notification_templates
       WHERE event = 'article' AND enabled = 1 LIMIT 1`
    )
    .get()
  if (!isWanted) {
    return
  }
  const insert = db.prepare(
    `INSERT INTO notification_articles (article_id, created_at) VALUES (?, ?)
     ON CONFLICT DO NOTHING`
  )
  const now = Date.now()
  for (const id of articleIds) {
    insert.run(id, now)
  }
}

export const hasDueArticles = () =>
  getDb()
    .prepare('SELECT 1 FROM notification_articles WHERE created_at <= ?')
    .get(Date.now() - ARTICLES_WAIT_MS) !== undefined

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
  const db = getDb()
  const users = db
    .prepare(
      `SELECT DISTINCT u.id FROM users u
       JOIN notification_templates t ON t.user_id = u.id
       WHERE t.event = 'article' AND t.enabled = 1 AND u.disabled_at IS NULL`
    )
    .all()
  const findArticles = db.prepare(
    `SELECT a.title, a.url, a.sort_at, COALESCE(s.title, f.title) AS feed_title,
       s.id AS subscription_id, s.category_id, c.name AS category
     ${FROM_SUBSCRIBED}
     JOIN notification_articles na ON na.article_id = a.id
     LEFT JOIN categories c ON c.id = s.category_id
     WHERE a.sort_at >= s.unread_from AND ${IS_VISIBLE} AND ${IS_UNREAD}
     ORDER BY a.sort_at DESC, a.id DESC`
  )
  for (const { id } of users) {
    const userId = Number(id)
    const rows = findArticles.all({ userId })
    const notices = getTemplates(userId)
      .filter(({ event }) => event === 'article')
      .map((template): Notice => {
        const articles = rows
          .filter(row => isFrom(template, row))
          .map(toArticle)
        return {
          details: { event: 'article', articles },
          templateIds: [template.id],
        }
      })
    notifyUser(
      userId,
      notices.filter(
        ({ details }) =>
          details.event === 'article' && details.articles.length > 0
      )
    )
  }
  db.exec('DELETE FROM notification_articles')
}

export const queueFailure = (feedId: number) => {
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
      `SELECT s.user_id, COALESCE(s.title, f.title) AS title, f.url,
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
    notifyUser(userId, [{ details, templateIds: null }])
  }
  db.exec('DELETE FROM notification_failures')
}
