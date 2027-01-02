import type { SQLOutputValue } from 'node:sqlite'
import { AI_SUMMARY_MAX_ARTICLES } from '@/constants/ai'
import {
  ARTICLE_FREQUENCIES,
  ARTICLES_WAIT_MS,
  FAILURES_WAIT_MS,
} from '@/constants/notifications'
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales'
import { FROM_SUBSCRIBED, IS_UNREAD, IS_VISIBLE } from '@/lib/db/articleSql'
import { getDb } from '@/lib/db/client'
import { findUnreadEvents } from '@/lib/db/events'
import { isFeatureOn } from '@/lib/db/features'
import { readConditions } from '@/lib/db/filterConditions'
import { notifyUser } from '@/lib/db/notificationDeliveries'
import { getTargets } from '@/lib/db/notificationTargets'
import { dropArticles, getTemplate } from '@/lib/db/notificationTemplates'
import { getUserSettings } from '@/lib/db/userSettings'
import { getPresetText } from '@/lib/notifications/texts'
import type { ArticleToSummarize } from '@/types/ai'
import type { FilterMatch } from '@/types/filters'
import type {
  ArticleFrequency,
  DueTemplate,
  EventDetails,
  FilterDetails,
  NotificationTemplate,
  NotifiedArticle,
} from '@/types/notifications'
import { getFilterName } from '@/utils/filterName'
import { getLastTimeOfDay } from '@/utils/lastTimeOfDay'
import { usesVariable } from '@/utils/template'
import { hasCredentials, hideCredentials } from '@/utils/urls'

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

const isSummary = ({ text, preset }: NotificationTemplate) =>
  isFeatureOn('ai') &&
  usesVariable(text ?? getPresetText(preset, DEFAULT_LOCALE), 'summary')

const isDue = (row: Record<string, SQLOutputValue>, now: number) => {
  const queuedAt = Number(row.queued_at)
  const notifiedAt = Number(row.notified_at)
  if (row.send_minute === null) {
    const wait = ARTICLE_FREQUENCIES[row.frequency as ArticleFrequency]
    return queuedAt <= now - ARTICLES_WAIT_MS && notifiedAt + wait <= now
  }
  const sendAt = getLastTimeOfDay(
    now,
    Number(row.send_minute),
    row.time_zone === null ? undefined : String(row.time_zone)
  )
  return queuedAt <= sendAt && notifiedAt < sendAt
}

const getDueTemplates = (): DueTemplate[] => {
  const now = Date.now()
  return getDb()
    .prepare(
      `SELECT t.id, t.user_id, t.frequency, t.send_minute, t.notified_at,
         u.time_zone, MIN(ta.created_at) AS queued_at
       FROM notification_templates t
       JOIN users u ON u.id = t.user_id
       JOIN notification_template_articles ta ON ta.template_id = t.id
       WHERE t.event = 'article' AND t.enabled = 1 AND u.disabled_at IS NULL
       GROUP BY t.id`
    )
    .all()
    .filter(row => isDue(row, now))
    .flatMap(row => {
      const userId = Number(row.user_id)
      const template = getTemplate(userId, Number(row.id))
      const notifiedAt =
        row.notified_at === null ? null : Number(row.notified_at)
      return template ? [{ userId, template, notifiedAt }] : []
    })
}

const getDueLists = () =>
  getDueTemplates().filter(({ template }) => !isSummary(template))

/** These are for createSummaries(), since AI must be asked first. */
export const getDueSummaries = () =>
  getDueTemplates().filter(({ template }) => isSummary(template))

export const hasDueArticles = () => getDueLists().length > 0

const isFrom = (
  { source, subscriptionIds, categoryIds }: NotificationTemplate,
  row: Record<string, SQLOutputValue>
) =>
  source === 'all' ||
  (source === 'feeds'
    ? subscriptionIds.includes(Number(row.subscription_id))
    : row.category_id !== null && categoryIds.includes(Number(row.category_id)))

/** What has been read while it waited is left out. */
const findQueued = ({ userId, template }: DueTemplate, time: number) =>
  getDb()
    .prepare(
      `SELECT a.id, a.title, a.url, a.sort_at, f.url AS feed_url,
         COALESCE(s.title, f.title) AS feed_title,
         s.id AS subscription_id, s.category_id, c.name AS category
       ${FROM_SUBSCRIBED}
       JOIN notification_template_articles ta
         ON ta.article_id = a.id AND ta.template_id = :templateId
       LEFT JOIN categories c ON c.id = s.category_id
       WHERE ta.created_at <= :time AND a.sort_at >= s.unread_from
         AND ${IS_VISIBLE} AND ${IS_UNREAD}
       ORDER BY a.sort_at DESC, a.id DESC`
    )
    .all({ userId, templateId: template.id, time })
    .filter(row => isFrom(template, row))

const notifyAboutQueued = (
  due: DueTemplate,
  time: number,
  summary: string | null
) => {
  const { id } = due.template
  const articles = findQueued(due, time).map(toArticle)
  if (articles.length > 0) {
    notifyUser(due.userId, [
      { details: { event: 'article', articles, summary }, templateIds: [id] },
    ])
  }
  dropArticles(id, time)
}

/** Must run in a transaction. */
export const notifyAboutArticles = () => {
  const now = Date.now()
  for (const due of getDueLists()) {
    notifyAboutQueued(due, now, null)
  }
}

/** Must run in a transaction. What came after AI was asked is for the next. */
export const notifyAboutSummary = notifyAboutQueued

/**
 * The newest, for AI to read. Never from a feed with a password. The language
 * is null when there is nowhere to send the summary.
 */
export const getArticlesToSummarize = (
  due: DueTemplate
): { articles: ArticleToSummarize[]; locale: Locale | null } => {
  const { userId, template } = due
  const { targetIds } = template
  const target = getTargets(userId).find(
    ({ id, isEnabled }) => isEnabled && (targetIds?.includes(id) ?? true)
  )
  const getHtml = getDb().prepare(
    'SELECT COALESCE(full_html, content_html) AS html FROM articles WHERE id = ?'
  )
  return {
    locale: target ? (getUserSettings(userId).language ?? target.locale) : null,
    articles: findQueued(due, Date.now())
      .filter(({ feed_url }) => !hasCredentials(String(feed_url)))
      .slice(0, AI_SUMMARY_MAX_ARTICLES)
      .map(({ id, title, feed_title }) => ({
        title: String(title),
        feed: String(feed_title),
        html: String(getHtml.get(id)?.html ?? ''),
      })),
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
