import type { SQLOutputValue } from 'node:sqlite'
import { FILTER_PREVIEW_ARTICLES } from '@/constants/filters'
import { getDb } from '@/lib/db/client'
import { readConditions } from '@/lib/db/filterConditions'
import { createMatcher } from '@/lib/filters/createMatcher'
import type {
  FilterAction,
  FilterDraft,
  FilterMatch,
  FilterPreview,
} from '@/types/filters'

type StoredFilter = FilterDraft & { id: number; userId: number }

type Row = Record<string, SQLOutputValue>

const toText = (value: SQLOutputValue) =>
  value === null ? null : String(value)

const toFilterable = (row: Row) => ({
  title: String(row.title),
  author: toText(row.author),
  url: toText(row.url),
  contentHtml: toText(row.content_html),
})

/** The text is most of the database, so it is only read when it is needed. */
const getColumns = ({ conditions }: Pick<FilterDraft, 'conditions'>) =>
  `a.id, a.title, a.author, a.url, ${
    conditions.some(({ field }) => field === 'text')
      ? 'a.content_html'
      : 'NULL AS content_html'
  }`

const readArticles = (userId: number, draft: FilterDraft) =>
  getDb()
    .prepare(
      `SELECT ${getColumns(draft)}, a.sort_at,
         COALESCE(s.title, f.title) AS feed_title
       FROM articles a
       JOIN subscriptions s ON s.feed_id = a.feed_id AND s.user_id = :userId
       JOIN feeds f ON f.id = a.feed_id
       WHERE (:subscriptionId IS NULL OR s.id = :subscriptionId)
         AND (:categoryId IS NULL OR s.category_id = :categoryId)
       ORDER BY a.sort_at DESC, a.id DESC`
    )
    .iterate({
      userId,
      subscriptionId: draft.subscriptionId,
      categoryId: draft.categoryId,
    })

export const previewFilter = (
  userId: number,
  draft: FilterDraft
): FilterPreview => {
  const matches = createMatcher(draft)
  const preview: FilterPreview = { count: 0, total: 0, latest: [] }
  for (const row of readArticles(userId, draft)) {
    preview.total++
    if (!matches(toFilterable(row))) {
      continue
    }
    preview.count++
    if (preview.latest.length < FILTER_PREVIEW_ARTICLES) {
      preview.latest.push({
        id: Number(row.id),
        title: String(row.title),
        feedTitle: String(row.feed_title),
        sortAt: Number(row.sort_at),
      })
    }
  }
  return preview
}

const saveForUser = (userId: number, articleId: number, now: number) => {
  getDb()
    .prepare(
      `INSERT INTO article_states (user_id, article_id, saved_at)
       VALUES (?, ?, ?)
       ON CONFLICT (user_id, article_id) DO UPDATE SET
         saved_at = COALESCE(saved_at, excluded.saved_at)`
    )
    .run(userId, articleId, now)
}

/**
 * An article is saved only when it starts to match. If the user takes it away
 * from the saved ones, it stays away.
 */
const addMatch = (
  filter: { id: number; userId: number; action: FilterAction },
  articleId: number,
  now: number
) => {
  const { changes } = getDb()
    .prepare(
      `INSERT INTO filter_matches (article_id, filter_id) VALUES (?, ?)
       ON CONFLICT DO NOTHING`
    )
    .run(articleId, filter.id)
  if (changes > 0 && filter.action === 'save') {
    saveForUser(filter.userId, articleId, now)
  }
  return changes > 0
}

/** Must run in a transaction. */
export const applyFilter = (filter: StoredFilter) => {
  const db = getDb()
  const now = Date.now()
  const matches = createMatcher(filter)
  const matched = new Set<number>()
  for (const row of readArticles(filter.userId, filter)) {
    if (matches(toFilterable(row))) {
      matched.add(Number(row.id))
    }
  }
  const remove = db.prepare(
    'DELETE FROM filter_matches WHERE article_id = ? AND filter_id = ?'
  )
  const earlier = db
    .prepare('SELECT article_id FROM filter_matches WHERE filter_id = ?')
    .all(filter.id)
  for (const row of earlier) {
    const articleId = Number(row.article_id)
    if (!matched.has(articleId)) {
      remove.run(articleId, filter.id)
    }
  }
  for (const articleId of matched) {
    addMatch(filter, articleId, now)
  }
  db.prepare('UPDATE filters SET applied_at = ? WHERE id = ?').run(
    now,
    filter.id
  )
  return matched.size
}

const getActiveFilters = (feedId: number, userId: number | null) =>
  getDb()
    .prepare(
      `SELECT fi.id, fi.user_id, fi.match, fi.conditions, fi.action,
         fi.notifies
       FROM filters fi
       JOIN subscriptions s ON s.user_id = fi.user_id AND s.feed_id = :feedId
       WHERE fi.enabled = 1
         AND (fi.subscription_id IS NULL OR fi.subscription_id = s.id)
         AND (fi.category_id IS NULL OR fi.category_id = s.category_id)
         AND (:userId IS NULL OR fi.user_id = :userId)`
    )
    .all({ feedId, userId })
    .map(row => ({
      id: Number(row.id),
      userId: Number(row.user_id),
      match: row.match as FilterDraft['match'],
      conditions: readConditions(row.conditions),
      action: row.action as FilterAction,
      notifies: row.notifies === 1,
    }))

/** Must run in a transaction. Returns the matches that users want to know of. */
export const filterArticles = (feedId: number, articleIds: number[]) => {
  const filters = articleIds.length > 0 ? getActiveFilters(feedId, null) : []
  return runFilters(filters, articleIds)
}

export const forgetCategoryMatches = (
  feedId: number,
  userId: number,
  newCategoryId: number | null
) => {
  getDb()
    .prepare(
      `DELETE FROM filter_matches
       WHERE filter_id IN (
           SELECT id FROM filters
           WHERE user_id = :userId AND category_id IS NOT NULL
             AND category_id IS NOT :newCategoryId
         )
         AND article_id IN (SELECT id FROM articles WHERE feed_id = :feedId)`
    )
    .run({ userId, feedId, newCategoryId })
}

export const filterFeedForUser = (feedId: number, userId: number) => {
  const filters = getActiveFilters(feedId, userId)
  if (filters.length === 0) {
    return
  }
  const rows = getDb()
    .prepare('SELECT id FROM articles WHERE feed_id = ?')
    .all(feedId)
  runFilters(
    filters,
    rows.map(row => Number(row.id))
  )
}

const runFilters = (
  filters: ReturnType<typeof getActiveFilters>,
  articleIds: number[]
) => {
  const toNotify: FilterMatch[] = []
  if (filters.length === 0) {
    return toNotify
  }
  const db = getDb()
  const now = Date.now()
  const remove = db.prepare(
    'DELETE FROM filter_matches WHERE article_id = ? AND filter_id = ?'
  )
  const read = db.prepare(
    `SELECT ${getColumns({
      conditions: filters.flatMap(({ conditions }) => conditions),
    })} FROM articles a WHERE a.id = ?`
  )
  const matchers = filters.map(filter => ({
    filter,
    matches: createMatcher(filter),
  }))
  for (const id of articleIds) {
    const row = read.get(id)
    if (!row) {
      continue
    }
    const article = toFilterable(row)
    for (const { filter, matches } of matchers) {
      if (!matches(article)) {
        remove.run(id, filter.id)
      } else if (addMatch(filter, id, now) && filter.notifies) {
        toNotify.push({ filterId: filter.id, articleId: id })
      }
    }
  }
  return toNotify
}
