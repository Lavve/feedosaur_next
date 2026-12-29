import type { SQLOutputValue } from 'node:sqlite'
import { getDb } from '@/lib/db/client'
import { getIconAddress, JOIN_ICON } from '@/lib/db/feedIcons'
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

export const getCategories = (userId: number) =>
  getDb()
    .prepare(`${SELECT_CATEGORIES} WHERE c.user_id = ? ORDER BY c.name`)
    .all(userId)
    .map(toCategory)

export const getCategory = (userId: number, id: number) => {
  const row = getDb()
    .prepare(`${SELECT_CATEGORIES} WHERE c.user_id = ? AND c.id = ?`)
    .get(userId, id)
  return row ? toCategory(row) : null
}

export const getCategoryId = (userId: number, name: string) => {
  const row = getDb()
    .prepare('SELECT id FROM categories WHERE user_id = ? AND name = ?')
    .get(userId, name)
  return row ? Number(row.id) : null
}

export const getCategoryNames = (userId: number) =>
  getCategories(userId).map(({ name }) => name)

export const getCategoryFeeds = (userId: number): CategoryFeed[] =>
  getDb()
    .prepare(
      `SELECT s.id, COALESCE(s.title, f.title) AS title, s.category_id,
         f.id AS feed_id, fic.changed_at AS icon_version
       FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       ${JOIN_ICON}
       WHERE s.user_id = ?
       ORDER BY COALESCE(s.title, f.title) COLLATE NOCASE`
    )
    .all(userId)
    .map(row => ({
      id: Number(row.id),
      title: String(row.title),
      icon: getIconAddress(row),
      categoryId: row.category_id === null ? null : Number(row.category_id),
    }))

/** One that exists keeps its look. */
export const getOrCreateCategory = (
  userId: number,
  name: string,
  { color, icon }: CategoryLook = { color: null, icon: null }
) => {
  const db = getDb()
  db.prepare(
    `INSERT INTO categories (user_id, name, color, icon) VALUES (?, ?, ?, ?)
     ON CONFLICT (user_id, name) DO NOTHING`
  ).run(userId, name, color, icon)
  const row = db
    .prepare('SELECT id FROM categories WHERE user_id = ? AND name = ?')
    .get(userId, name)
  return Number(row?.id)
}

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

const mergeInto = (userId: number, id: number, otherId: number) => {
  const db = getDb()
  db.prepare(
    'UPDATE filters SET category_id = ? WHERE user_id = ? AND category_id = ?'
  ).run(id, userId, otherId)
  db.prepare(
    `INSERT INTO notification_template_categories (template_id, category_id)
     SELECT template_id, ? FROM notification_template_categories
     WHERE category_id = ?
     ON CONFLICT DO NOTHING`
  ).run(id, otherId)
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

/** Must run in a transaction. Returns the id of the category. */
export const saveCategory = (
  userId: number,
  id: number | null,
  { name, color, icon, subscriptionIds }: CategoryDraft
) => {
  const db = getDb()
  const existing = getCategoryId(userId, name)
  const categoryId = id ?? getOrCreateCategory(userId, name)
  const chosen = new Set(subscriptionIds)
  for (const feed of getCategoryFeeds(userId)) {
    if (id !== null && feed.categoryId === id && !chosen.has(feed.id)) {
      setSubscriptionCategory(userId, feed.id, null)
    }
  }
  if (existing !== null && existing !== categoryId) {
    mergeInto(userId, categoryId, existing)
  }
  db.prepare(
    `UPDATE categories SET name = ?, color = ?, icon = ?
     WHERE user_id = ? AND id = ?`
  ).run(name, color, icon, userId, categoryId)
  for (const subscriptionId of chosen) {
    setSubscriptionCategory(userId, subscriptionId, categoryId)
  }
  return categoryId
}

export const deleteCategory = (userId: number, id: number) => {
  getDb()
    .prepare('DELETE FROM categories WHERE user_id = ? AND id = ?')
    .run(userId, id)
}
