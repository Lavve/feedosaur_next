import type { SQLOutputValue } from 'node:sqlite'
import {
  getCategories,
  getCategory,
  getCategoryFeeds,
} from '@/lib/db/categories'
import { getDb } from '@/lib/db/client'
import { readConditions } from '@/lib/db/filterConditions'
import { applyFilter } from '@/lib/db/filterMatches'
import type {
  Filter,
  FilterAction,
  FilterDraft,
  FilterPlaces,
} from '@/types/filters'

const SELECT_FILTERS = `SELECT fi.id, fi.subscription_id, fi.category_id, fi.match,
  fi.conditions, fi.action, fi.enabled,
  fi.notifies, fi.name,
  (SELECT json_group_array(template_id) FROM filter_templates
   WHERE filter_id = fi.id) AS template_ids,
  COALESCE(c.name, s.title, f.title) AS place_name,
  (SELECT COUNT(*) FROM filter_matches fm
   JOIN articles a ON a.id = fm.article_id
   JOIN subscriptions mine
     ON mine.feed_id = a.feed_id AND mine.user_id = fi.user_id
   WHERE fm.filter_id = fi.id) AS match_count
FROM filters fi
LEFT JOIN subscriptions s ON s.id = fi.subscription_id
LEFT JOIN feeds f ON f.id = s.feed_id
LEFT JOIN categories c ON c.id = fi.category_id`

const toFilter = (row: Record<string, SQLOutputValue>): Filter => ({
  id: Number(row.id),
  subscriptionId:
    row.subscription_id === null ? null : Number(row.subscription_id),
  categoryId: row.category_id === null ? null : Number(row.category_id),
  match: row.match as FilterDraft['match'],
  conditions: readConditions(row.conditions),
  action: row.action as FilterAction,
  notifies: row.notifies === 1,
  name: String(row.name ?? ''),
  templateIds: JSON.parse(String(row.template_ids)),
  isEnabled: row.enabled === 1,
  placeName: row.place_name === null ? null : String(row.place_name),
  matchCount: Number(row.match_count),
})

export const getFilters = (userId: number) =>
  getDb()
    .prepare(`${SELECT_FILTERS} WHERE fi.user_id = ? ORDER BY fi.id DESC`)
    .all(userId)
    .map(toFilter)

const PLACE_CONDITIONS = {
  feed: `fi.subscription_id = :id OR fi.category_id = (
    SELECT category_id FROM subscriptions WHERE id = :id AND user_id = :userId)`,
  category: 'fi.category_id = :id',
}

/** Those that work on its articles, with the ones for only this place first. */
export const getPlaceFilters = (
  userId: number,
  place: keyof typeof PLACE_CONDITIONS,
  id: number
) =>
  getDb()
    .prepare(
      `${SELECT_FILTERS} WHERE fi.user_id = :userId AND (
         ${PLACE_CONDITIONS[place]}
         OR (fi.subscription_id IS NULL AND fi.category_id IS NULL))
       ORDER BY fi.subscription_id IS NULL, fi.category_id IS NULL, fi.id DESC`
    )
    .all({ userId, id })
    .map(toFilter)

export const countFilters = (userId: number) =>
  Number(
    getDb()
      .prepare('SELECT COUNT(*) AS count FROM filters WHERE user_id = ?')
      .get(userId)?.count
  )

export const getFilter = (userId: number, id: number) => {
  const row = getDb()
    .prepare(`${SELECT_FILTERS} WHERE fi.user_id = ? AND fi.id = ?`)
    .get(userId, id)
  return row ? toFilter(row) : null
}

export const getFilterPlaces = (userId: number): FilterPlaces => ({
  feeds: getCategoryFeeds(userId).map(({ id, title }) => ({ id, title })),
  categories: getCategories(userId).map(({ id, name }) => ({ id, name })),
})

/** True for a filter that is for all feeds. */
export const hasFilterPlace = (
  userId: number,
  { subscriptionId, categoryId }: FilterDraft
) =>
  (subscriptionId === null ||
    getCategoryFeeds(userId).some(({ id }) => id === subscriptionId)) &&
  (categoryId === null || getCategory(userId, categoryId) !== null)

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

const saveTemplateIds = (id: number, templateIds: number[]) => {
  const db = getDb()
  db.prepare('DELETE FROM filter_templates WHERE filter_id = ?').run(id)
  const insert = db.prepare(
    'INSERT INTO filter_templates (filter_id, template_id) VALUES (?, ?)'
  )
  for (const templateId of templateIds) {
    insert.run(id, templateId)
  }
}

/** Must run in a transaction. */
export const createFilter = (userId: number, draft: FilterDraft) => {
  const now = Date.now()
  const { lastInsertRowid } = getDb()
    .prepare(
      `INSERT INTO filters
         (user_id, subscription_id, category_id, match, conditions, action,
          notifies, name, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      draft.subscriptionId,
      draft.categoryId,
      draft.match,
      JSON.stringify(draft.conditions),
      draft.action,
      draft.notifies ? 1 : 0,
      draft.name || null,
      now,
      now
    )
  const id = Number(lastInsertRowid)
  saveTemplateIds(id, draft.templateIds)
  return { id, count: applyFilter({ ...draft, id, userId }) }
}

/** Must run in a transaction. */
export const changeFilter = (
  userId: number,
  { id, action }: Filter,
  draft: FilterDraft,
  isEnabled = true
) => {
  getDb()
    .prepare(
      `UPDATE filters SET subscription_id = ?, category_id = ?, match = ?, conditions = ?,
         action = ?, notifies = ?, name = ?, enabled = ?, updated_at = ?
       WHERE user_id = ? AND id = ?`
    )
    .run(
      draft.subscriptionId,
      draft.categoryId,
      draft.match,
      JSON.stringify(draft.conditions),
      draft.action,
      draft.notifies ? 1 : 0,
      draft.name || null,
      isEnabled ? 1 : 0,
      Date.now(),
      userId,
      id
    )
  saveTemplateIds(id, draft.templateIds)
  if (action !== draft.action) {
    // The new action has not been done for the articles that matched before
    clearMatches(id)
  }
  return isEnabled ? applyFilter({ ...draft, id, userId }) : 0
}

/** Must run in a transaction. */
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
