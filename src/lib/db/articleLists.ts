import type { SQLInputValue, SQLOutputValue } from 'node:sqlite'
import { AI_ARTICLE_TEXT_MIN_LENGTH } from '@/constants/ai'
import {
  ARTICLES_PER_PAGE,
  EXCERPT_SOURCE_LENGTH,
  SEARCH_HITS,
} from '@/constants/articles'
import {
  FROM_SUBSCRIBED,
  IS_UNREAD,
  IS_VISIBLE,
  JOIN_STATE,
} from '@/lib/db/articleSql'
import { toCategoryLook } from '@/lib/db/categories'
import { getDb } from '@/lib/db/client'
import { getIconAddress, JOIN_ICON } from '@/lib/db/feedIcons'
import { getPluginData, isPluginEnabled } from '@/lib/db/plugins'
import { getAttachments } from '@/lib/feeds/getAttachments'
import type {
  Article,
  ArticleContent,
  ArticleContents,
  ArticleOrder,
  ArticlePage,
  ArticlePosition,
  ArticleQuery,
  CategoryFilter,
  FoundArticles,
} from '@/types/articles'
import { createCursor, parseCursor } from '@/utils/articleCursor'
import { toArticleText } from '@/utils/articleText'
import { createExcerpt } from '@/utils/createExcerpt'
import { removeEmptyBlocks } from '@/utils/removeEmptyBlocks'
import { toSearchMatch } from '@/utils/searchText'
import { getTextLength } from '@/utils/textLength'
import { hasCredentials, hideCredentials } from '@/utils/urls'
import { getYouTubeId } from '@/utils/youTube'

type Condition = {
  sql: string
  parameters: Record<string, SQLInputValue>
}

const COLUMNS = `a.id, a.title, a.url, a.author, a.image_url, a.sort_at,
  substr(a.content_html, 1, ${EXCERPT_SOURCE_LENGTH}) AS html_start,
  COALESCE(s.title, f.title) AS feed_title, f.language,
  f.id AS feed_id, fic.changed_at AS icon_version,
  s.id AS subscription_id, s.category_id,
  st.saved_at, ${IS_UNREAD} AS is_unread,
  EXISTS (
    SELECT 1 FROM article_summaries su
    WHERE su.user_id = :userId AND su.article_id = a.id
  ) AS has_summary`

const toText = (value: SQLOutputValue) =>
  value === null ? null : String(value)

const getCategory = (row: Record<string, SQLOutputValue>) => {
  if (row.subscription_id === null) {
    return null
  }
  return row.category_id === null ? 'none' : Number(row.category_id)
}

const toArticle = (
  row: Record<string, SQLOutputValue>,
  pluginData: Article['pluginData'] = {}
): Article => ({
  id: Number(row.id),
  title: String(row.title),
  url: toText(row.url),
  author: toText(row.author),
  language: toText(row.language) ?? '',
  feedTitle: String(row.feed_title),
  feedIcon: getIconAddress(row),
  category: getCategory(row),
  subscriptionId:
    row.subscription_id === null ? null : Number(row.subscription_id),
  imageUrl: toText(row.image_url),
  excerpt: createExcerpt(toText(row.html_start)),
  sortAt: Number(row.sort_at),
  isRead: row.is_unread !== 1,
  isSaved: row.saved_at !== null,
  hasSummary: row.has_summary === 1,
  pluginData,
})

export const getFeedCondition = ({
  category,
  subscriptionId,
}: ArticleQuery): Condition => {
  if (subscriptionId !== null) {
    return { sql: 's.id = :subscriptionId', parameters: { subscriptionId } }
  }
  if (category === 'none') {
    return { sql: 's.category_id IS NULL', parameters: {} }
  }
  if (category !== null) {
    return { sql: 's.category_id = :category', parameters: { category } }
  }
  return { sql: 'TRUE', parameters: {} }
}

/** What a filter matches is shown also when a filter hides it. */
const getVisibleCondition = ({ view, filterId }: ArticleQuery): Condition =>
  view === 'filter'
    ? {
        sql: `a.id IN (
          SELECT fm.article_id FROM filter_matches fm
          JOIN filters fi ON fi.id = fm.filter_id
          WHERE fi.id = :filterId AND fi.user_id = :userId)`,
        parameters: { filterId: filterId ?? null },
      }
    : { sql: IS_VISIBLE, parameters: {} }

const getDirection = (order: ArticleOrder) =>
  order === 'oldest' ? 'ASC' : 'DESC'

const getCursorCondition = (
  cursor: string | null,
  column: string,
  order: ArticleOrder
): Condition => {
  const position = parseCursor(cursor)
  return position
    ? {
        sql: `(${column}, a.id) ${order === 'oldest' ? '>' : '<'} (:cursorTime, :cursorId)`,
        parameters: {
          cursorTime: position.time,
          cursorId: position.id,
        },
      }
    : { sql: 'TRUE', parameters: {} }
}

const createPage = (
  rows: Record<string, SQLOutputValue>[],
  column: string,
  limit: number
): ArticlePage => {
  const page = rows.slice(0, limit)
  const last = page.at(-1)
  const pluginData = getPluginData(page.map(({ id }) => Number(id)))
  return {
    articles: page.map(row => toArticle(row, pluginData.get(Number(row.id)))),
    endCursor: last
      ? createCursor(Number(last[column]), Number(last.id))
      : null,
    hasMore: rows.length > limit,
  }
}

const getSavedPage = (
  userId: number,
  order: ArticleOrder,
  cursor: string | null,
  limit: number
) => {
  const after = getCursorCondition(cursor, 'st.saved_at', order)
  const direction = getDirection(order)
  const rows = getDb()
    .prepare(
      `SELECT ${COLUMNS}
       FROM article_states st
       JOIN articles a ON a.id = st.article_id
       JOIN feeds f ON f.id = a.feed_id
       ${JOIN_ICON}
       LEFT JOIN subscriptions s
         ON s.feed_id = a.feed_id AND s.user_id = :userId
       WHERE st.user_id = :userId AND st.saved_at IS NOT NULL AND ${after.sql}
       ORDER BY st.saved_at ${direction}, a.id ${direction}
       LIMIT :limit`
    )
    .all({ userId, limit: limit + 1, ...after.parameters })
  return createPage(rows, 'saved_at', limit)
}

const WHERE_FOUND = `LEFT JOIN subscriptions s
         ON s.feed_id = a.feed_id AND s.user_id = :userId
       ${JOIN_STATE}
       WHERE a.id IN (
           SELECT rowid FROM article_search WHERE article_search MATCH :match)
         AND (st.saved_at IS NOT NULL OR (s.id IS NOT NULL AND ${IS_VISIBLE}))`

const getFoundPage = (
  userId: number,
  { search = '', order }: ArticleQuery,
  cursor: string | null,
  limit: number
) => {
  const match = toSearchMatch(search)
  if (!match) {
    return createPage([], 'sort_at', limit)
  }
  const after = getCursorCondition(cursor, 'a.sort_at', order)
  const direction = getDirection(order)
  const rows = getDb()
    .prepare(
      `SELECT ${COLUMNS}
       FROM articles a
       JOIN feeds f ON f.id = a.feed_id
       ${JOIN_ICON}
       ${WHERE_FOUND}
         AND ${after.sql}
       ORDER BY a.sort_at ${direction}, a.id ${direction}
       LIMIT :limit`
    )
    .all({ userId, match, limit: limit + 1, ...after.parameters })
  return createPage(rows, 'sort_at', limit)
}

export const getArticlePage = (
  userId: number,
  query: ArticleQuery,
  cursor: string | null = null,
  limit = ARTICLES_PER_PAGE
): ArticlePage => {
  if (query.view === 'saved') {
    return getSavedPage(userId, query.order, cursor, limit)
  }
  if (query.view === 'search') {
    return getFoundPage(userId, query, cursor, limit)
  }
  const feeds = getFeedCondition(query)
  const visible = getVisibleCondition(query)
  const after = getCursorCondition(cursor, 'a.sort_at', query.order)
  const direction = getDirection(query.order)
  const rows = getDb()
    .prepare(
      `SELECT ${COLUMNS}
       ${FROM_SUBSCRIBED}
       ${JOIN_ICON}
       WHERE ${feeds.sql} AND ${after.sql} AND ${visible.sql}
         AND ${query.view === 'unread' ? IS_UNREAD : 'TRUE'}
       ORDER BY a.sort_at ${direction}, a.id ${direction}
       LIMIT :limit`
    )
    .all({
      userId,
      limit: limit + 1,
      ...feeds.parameters,
      ...visible.parameters,
      ...after.parameters,
    })
  return createPage(rows, 'sort_at', limit)
}

export const findArticles = (userId: number, search: string): FoundArticles => {
  const match = toSearchMatch(search)
  if (!match) {
    return { articles: [], count: 0 }
  }
  const query: ArticleQuery = {
    view: 'search',
    category: null,
    subscriptionId: null,
    order: 'newest',
    search,
  }
  const row = getDb()
    .prepare(`SELECT COUNT(*) AS count FROM articles a ${WHERE_FOUND}`)
    .get({ userId, match })
  return {
    articles: getFoundPage(userId, query, null, SEARCH_HITS).articles,
    count: Number(row?.count),
  }
}

/** Those that still belong in a list, also when they have been read since. */
export const getListedArticles = (
  userId: number,
  query: ArticleQuery,
  ids: number[]
): Article[] => {
  const feeds = getFeedCondition(query)
  const visible = getVisibleCondition(query)
  const keepsSaved = query.view === 'saved' || query.view === 'search'
  const rows = getDb()
    .prepare(
      `SELECT ${COLUMNS}
       FROM articles a
       JOIN feeds f ON f.id = a.feed_id
       ${JOIN_ICON}
       LEFT JOIN subscriptions s
         ON s.feed_id = a.feed_id AND s.user_id = :userId
       ${JOIN_STATE}
       WHERE a.id IN (SELECT value FROM json_each(:ids)) AND ${feeds.sql}
         AND (${keepsSaved ? 'st.saved_at IS NOT NULL' : 'FALSE'}
           OR (s.id IS NOT NULL AND ${visible.sql}))`
    )
    .all({
      userId,
      ids: JSON.stringify(ids),
      ...feeds.parameters,
      ...visible.parameters,
    })
  const pluginData = getPluginData(rows.map(({ id }) => Number(id)))
  return rows.map(row => toArticle(row, pluginData.get(Number(row.id))))
}

/** All that the user may see, in the order of the ids. */
export const getArticlesById = (userId: number, ids: number[]) => {
  const articles = getListedArticles(
    userId,
    { view: 'saved', category: null, subscriptionId: null, order: 'newest' },
    ids
  )
  const byId = new Map(articles.map(article => [article.id, article]))
  return ids.flatMap(id => byId.get(id) ?? [])
}

export const getArticleIds = (
  userId: number,
  query: ArticleQuery,
  since: number
) => {
  const feeds = getFeedCondition(query)
  return getDb()
    .prepare(
      `SELECT a.id
       ${FROM_SUBSCRIBED}
       WHERE ${feeds.sql} AND a.first_seen_at > :since AND ${IS_VISIBLE}
         AND ${query.view === 'unread' ? IS_UNREAD : 'TRUE'}
       ORDER BY a.sort_at DESC, a.id DESC`
    )
    .all({ userId, since, ...feeds.parameters })
    .map(({ id }) => Number(id))
}

export const getSavedIds = (userId: number) =>
  getDb()
    .prepare(
      `SELECT article_id FROM article_states
       WHERE user_id = ? AND saved_at IS NOT NULL
       ORDER BY saved_at DESC, article_id DESC`
    )
    .all(userId)
    .map(row => Number(row.article_id))

const getNoSummary = (
  feedUrl: string,
  html: string | null
): ArticleContent['noSummary'] => {
  if (hasCredentials(feedUrl)) {
    return 'private'
  }
  return getTextLength(toArticleText(html ?? '')) < AI_ARTICLE_TEXT_MIN_LENGTH
    ? 'short'
    : null
}

const toContent = (row: Record<string, SQLOutputValue>): ArticleContent => {
  const url = toText(row.url)
  const html = removeEmptyBlocks(toText(row.html) ?? '') || null
  const raw = toText(row.raw)
  return {
    html,
    attachments: raw
      ? getAttachments(raw, {
          baseUrl: url ?? hideCredentials(String(row.feed_url)),
          html,
          imageUrl: toText(row.image_url),
        })
      : [],
    audioPositions: JSON.parse(String(row.audio_positions)),
    youTubeId: html?.includes('<iframe') ? null : getYouTubeId(url),
    noSummary: getNoSummary(String(row.feed_url), html),
  }
}

export const getArticleContents = (
  userId: number,
  ids: number[]
): ArticleContents => {
  const rows = getDb()
    .prepare(
      `SELECT a.id, a.url, a.image_url, a.raw, f.url AS feed_url,
         CASE WHEN :hasFullArticles AND EXISTS (
           SELECT 1 FROM subscriptions s
           WHERE s.feed_id = a.feed_id AND s.user_id = :userId
             AND s.full_text = 1
         ) THEN COALESCE(a.full_html, a.content_html)
         ELSE a.content_html END AS html,
         (SELECT json_group_object(p.url, p.seconds) FROM audio_positions p
          WHERE p.user_id = :userId AND p.article_id = a.id) AS audio_positions
       FROM articles a
       JOIN feeds f ON f.id = a.feed_id
       ${JOIN_STATE}
       WHERE a.id IN (SELECT value FROM json_each(:ids))
         AND (st.saved_at IS NOT NULL OR EXISTS (
           SELECT 1 FROM subscriptions s
           WHERE s.feed_id = a.feed_id AND s.user_id = :userId
         ))`
    )
    .all({
      userId,
      ids: JSON.stringify(ids),
      hasFullArticles: isPluginEnabled('full-articles') ? 1 : 0,
    })
  return Object.fromEntries(rows.map(row => [Number(row.id), toContent(row)]))
}

export const getNewArticles = (
  userId: number,
  query: ArticleQuery,
  since: number
): ArticlePosition[] => {
  const feeds = getFeedCondition(query)
  return getDb()
    .prepare(
      `SELECT a.id, a.sort_at
       ${FROM_SUBSCRIBED}
       WHERE ${feeds.sql} AND a.first_seen_at > :since
         AND ${IS_VISIBLE} AND ${IS_UNREAD}`
    )
    .all({ userId, since, ...feeds.parameters })
    .map(row => ({ id: Number(row.id), sortAt: Number(row.sort_at) }))
}

export const getCategoryFilters = (userId: number): CategoryFilter[] =>
  getDb()
    .prepare(
      `SELECT c.id, c.name, c.color, c.icon, SUM((
         SELECT COUNT(*) FROM articles a
         ${JOIN_STATE}
         WHERE a.feed_id = s.feed_id AND ${IS_VISIBLE} AND ${IS_UNREAD}
       )) AS unread_count
       FROM subscriptions s
       LEFT JOIN categories c ON c.id = s.category_id
       WHERE s.user_id = :userId
       GROUP BY c.id
       ORDER BY c.id IS NULL, c.name`
    )
    .all({ userId })
    .map(row => ({
      value: row.id === null ? 'none' : Number(row.id),
      name: toText(row.name),
      ...toCategoryLook(row),
      unreadCount: Number(row.unread_count),
    }))
