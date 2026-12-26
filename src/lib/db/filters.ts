import type { SQLOutputValue } from 'node:sqlite'
import { getDb } from '@/lib/db/client'
import { applyFilter } from '@/lib/db/filterMatches'
import type {
  Filter,
  FilterAction,
  FilterDraft,
  FilterFeed,
} from '@/types/filters'

const SELECT_FILTERS = `SELECT fi.id, fi.subscription_id, fi.match,
  fi.conditions, fi.action, fi.enabled,
  COALESCE(s.title, f.title) AS feed_title,
  (SELECT COUNT(*) FROM filter_matches fm
   JOIN articles a ON a.id = fm.article_id
   JOIN subscriptions mine
     ON mine.feed_id = a.feed_id AND mine.user_id = fi.user_id
   WHERE fm.filter_id = fi.id) AS match_count
FROM filters fi
LEFT JOIN subscriptions s ON s.id = fi.subscription_id
LEFT JOIN feeds f ON f.id = s.feed_id`

const toFilter = (row: Record<string, SQLOutputValue>): Filter => ({
  id: Number(row.id),
  subscriptionId:
    row.subscription_id === null ? null : Number(row.subscription_id),
  match: row.match as FilterDraft['match'],
  conditions: JSON.parse(String(row.conditions)),
  action: row.action as FilterAction,
  isEnabled: row.enabled === 1,
  feedTitle: row.feed_title === null ? null : String(row.feed_title),
  matchCount: Number(row.match_count),
})

export const getFilters = (userId: number) =>
  getDb()
    .prepare(`${SELECT_FILTERS} WHERE fi.user_id = ? ORDER BY fi.id DESC`)
    .all(userId)
    .map(toFilter)

/** Null when the filter does not belong to the user. */
export const getFilter = (userId: number, id: number) => {
  const row = getDb()
    .prepare(`${SELECT_FILTERS} WHERE fi.user_id = ? AND fi.id = ?`)
    .get(userId, id)
  return row ? toFilter(row) : null
}

/** The feeds that a filter can be for, in alphabetical order. */
export const getFilterFeeds = (userId: number): FilterFeed[] =>
  getDb()
    .prepare(
      `SELECT s.id, COALESCE(s.title, f.title) AS title FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ?
       ORDER BY title COLLATE NOCASE`
    )
    .all(userId)
    .map(row => ({ id: Number(row.id), title: String(row.title) }))

/** The article that a new filter starts from. */
export const getArticleForFilter = (userId: number, articleId: number) => {
  const row = getDb()
    .prepare(
      `SELECT a.title, s.id AS subscription_id FROM articles a
       LEFT JOIN subscriptions s
         ON s.feed_id = a.feed_id AND s.user_id = :userId
       WHERE a.id = :articleId AND (
         s.id IS NOT NULL OR EXISTS (
           SELECT 1 FROM article_states st
           WHERE st.article_id = a.id AND st.user_id = :userId
             AND st.saved_at IS NOT NULL
         ))`
    )
    .get({ userId, articleId })
  return row
    ? {
        title: String(row.title),
        subscriptionId:
          row.subscription_id === null ? null : Number(row.subscription_id),
      }
    : null
}

const clearMatches = (id: number) => {
  getDb().prepare('DELETE FROM filter_matches WHERE filter_id = ?').run(id)
}

/** Returns the number of articles that match. Must run in a transaction. */
export const createFilter = (userId: number, draft: FilterDraft) => {
  const now = Date.now()
  const { lastInsertRowid } = getDb()
    .prepare(
      `INSERT INTO filters
         (user_id, subscription_id, match, conditions, action,
          created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      draft.subscriptionId,
      draft.match,
      JSON.stringify(draft.conditions),
      draft.action,
      now,
      now
    )
  return applyFilter({ ...draft, id: Number(lastInsertRowid), userId })
}

/** Also turns the filter on. Must run in a transaction. */
export const changeFilter = (
  userId: number,
  { id, action }: Filter,
  draft: FilterDraft
) => {
  getDb()
    .prepare(
      `UPDATE filters SET subscription_id = ?, match = ?, conditions = ?,
         action = ?, enabled = 1, updated_at = ?
       WHERE user_id = ? AND id = ?`
    )
    .run(
      draft.subscriptionId,
      draft.match,
      JSON.stringify(draft.conditions),
      draft.action,
      Date.now(),
      userId,
      id
    )
  if (action !== draft.action) {
    // The new action has not been done for the articles that matched before
    clearMatches(id)
  }
  return applyFilter({ ...draft, id, userId })
}

/** Articles may have come in while it was off. Must run in a transaction. */
export const setFilterEnabled = (
  userId: number,
  filter: Filter,
  isEnabled: boolean
) => {
  getDb()
    .prepare('UPDATE filters SET enabled = ? WHERE user_id = ? AND id = ?')
    .run(isEnabled ? 1 : 0, userId, filter.id)
  if (isEnabled) {
    applyFilter({ ...filter, userId })
  }
}

export const deleteFilter = (userId: number, id: number) => {
  getDb()
    .prepare('DELETE FROM filters WHERE user_id = ? AND id = ?')
    .run(userId, id)
}
