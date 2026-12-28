import { FAILURES_WAIT_MS } from '@/constants/notifications'
import { IS_VISIBLE } from '@/lib/db/articleSql'
import { getDb } from '@/lib/db/client'
import { notifyUser } from '@/lib/db/notificationDeliveries'
import type { FilterCondition, FilterMatch } from '@/types/filters'
import type { EventDetails, FilterDetails } from '@/types/notifications'
import { getFilterName } from '@/utils/filterName'
import { hideCredentials } from '@/utils/urls'

type FoundArticles = { details: FilterDetails; templateIds: number[] }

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
         a.title, a.url, a.sort_at, COALESCE(s.title, f.title) AS feed_title
       FROM notification_matches nm
       JOIN filters mine ON mine.id = nm.filter_id
       JOIN articles a ON a.id = nm.article_id
       JOIN feeds f ON f.id = a.feed_id
       JOIN subscriptions s ON s.feed_id = a.feed_id AND s.user_id = mine.user_id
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
    found.details.articles.push({
      title: String(row.title),
      url: row.url === null ? null : String(row.url),
      feed: String(row.feed_title),
      date: Number(row.sort_at),
    })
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
