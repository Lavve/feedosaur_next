import type { SQLOutputValue } from 'node:sqlite'
import { getDb } from '@/lib/db/client'
import {
  filterFeedForUser,
  forgetCategoryMatches,
} from '@/lib/db/filterMatches'
import type {
  Category,
  CategoryDraft,
  CategoryFeed,
  CategoryLook,
} from '@/types/categories'

export const toCategoryLook = (row: Record<string, SQLOutputValue>) =>
  ({ color: row.color, icon: row.icon }) as CategoryLook

const SELECT_CATEGORIES = `SELECT c.id, c.name, c.color, c.icon,
  (SELECT COUNT(*) FROM subscriptions s WHERE s.category_id = c.id)
    AS feed_count
FROM categories c`

const toCategory = (row: Record<string, SQLOutputValue>): Category => ({
  id: Number(row.id),
  name: String(row.name),
  feedCount: Number(row.feed_count),
  ...toCategoryLook(row),
})

/** Always in alphabetical order. */
export const getCategories = (userId: number) =>
  getDb()
    .prepare(`${SELECT_CATEGORIES} WHERE c.user_id = ? ORDER BY c.name`)
    .all(userId)
    .map(toCategory)

/** Null when the category does not belong to the user. */
export const getCategory = (userId: number, id: number) => {
  const row = getDb()
    .prepare(`${SELECT_CATEGORIES} WHERE c.user_id = ? AND c.id = ?`)
    .get(userId, id)
  return row ? toCategory(row) : null
}

export const getCategoryNames = (userId: number) =>
  getCategories(userId).map(({ name }) => name)

export const getCategoryFeeds = (userId: number): CategoryFeed[] =>
  getDb()
    .prepare(
      `SELECT s.id, COALESCE(s.title, f.title) AS title, s.category_id
       FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       WHERE s.user_id = ?
       ORDER BY COALESCE(s.title, f.title) COLLATE NOCASE`
    )
    .all(userId)
    .map(row => ({
      id: Number(row.id),
      title: String(row.title),
      categoryId: row.category_id === null ? null : Number(row.category_id),
    }))

export const getOrCreateCategory = (userId: number, name: string) => {
  const db = getDb()
  db.prepare(
    `INSERT INTO categories (user_id, name) VALUES (?, ?)
     ON CONFLICT (user_id, name) DO NOTHING`
  ).run(userId, name)
  const row = db
    .prepare('SELECT id FROM categories WHERE user_id = ? AND name = ?')
    .get(userId, name)
  return Number(row?.id)
}

/** Filters can be for a category, so the feed is filtered again. */
export const setSubscriptionCategory = (
  userId: number,
  subscriptionId: number,
  categoryId: number | null
) => {
  const row = getDb()
    .prepare(
      `UPDATE subscriptions SET category_id = :categoryId
       WHERE user_id = :userId AND id = :subscriptionId
         AND category_id IS NOT :categoryId
       RETURNING feed_id`
    )
    .get({ userId, subscriptionId, categoryId })
  if (row) {
    const feedId = Number(row.feed_id)
    forgetCategoryMatches(feedId, userId, categoryId)
    filterFeedForUser(feedId, userId)
  }
}

/** The feeds and filters of the other category move here, and it is removed. */
const mergeInto = (userId: number, id: number, otherId: number) => {
  const db = getDb()
  db.prepare(
    'UPDATE filters SET category_id = ? WHERE user_id = ? AND category_id = ?'
  ).run(id, userId, otherId)
  for (const feed of getCategoryFeeds(userId)) {
    if (feed.categoryId === otherId) {
      setSubscriptionCategory(userId, feed.id, id)
    }
  }
  deleteCategory(userId, otherId)
  // The filters that moved have not seen the feeds that were here already
  const feeds = db
    .prepare(
      'SELECT feed_id FROM subscriptions WHERE user_id = ? AND category_id = ?'
    )
    .all(userId, id)
  for (const row of feeds) {
    filterFeedForUser(Number(row.feed_id), userId)
  }
}

/**
 * Creates the category when the id is null. A category that already has the
 * name becomes a part of this one. Must run in a transaction.
 */
export const saveCategory = (
  userId: number,
  id: number | null,
  { name, color, icon, subscriptionIds }: CategoryDraft
) => {
  const db = getDb()
  const existing = db
    .prepare('SELECT id FROM categories WHERE user_id = ? AND name = ?')
    .get(userId, name)
  const categoryId = id ?? getOrCreateCategory(userId, name)
  const chosen = new Set(subscriptionIds)
  for (const feed of getCategoryFeeds(userId)) {
    if (id !== null && feed.categoryId === id && !chosen.has(feed.id)) {
      setSubscriptionCategory(userId, feed.id, null)
    }
  }
  if (existing && Number(existing.id) !== categoryId) {
    mergeInto(userId, categoryId, Number(existing.id))
  }
  db.prepare(
    `UPDATE categories SET name = ?, color = ?, icon = ?
     WHERE user_id = ? AND id = ?`
  ).run(name, color, icon, userId, categoryId)
  for (const subscriptionId of chosen) {
    setSubscriptionCategory(userId, subscriptionId, categoryId)
  }
}

/** Keeps the feeds, and removes the filters for the category. */
export const deleteCategory = (userId: number, id: number) => {
  getDb()
    .prepare('DELETE FROM categories WHERE user_id = ? AND id = ?')
    .run(userId, id)
}
