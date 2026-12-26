import { getDb } from '@/lib/db/client'

export const getCategoryNames = (userId: number) =>
  getDb()
    .prepare(
      'SELECT name FROM categories WHERE user_id = ? ORDER BY name, position'
    )
    .all(userId)
    .map(row => String(row.name))

export const getOrCreateCategory = (userId: number, name: string) => {
  const db = getDb()
  db.prepare(
    `INSERT INTO categories (user_id, name, position)
     VALUES (:userId, :name,
       (SELECT COALESCE(MAX(position) + 1, 0) FROM categories
        WHERE user_id = :userId))
     ON CONFLICT (user_id, name) DO NOTHING`
  ).run({ userId, name })
  const row = db
    .prepare('SELECT id FROM categories WHERE user_id = ? AND name = ?')
    .get(userId, name)
  return Number(row?.id)
}

/** A category exists only as long as it has feeds. */
export const removeEmptyCategories = (userId: number) => {
  getDb()
    .prepare(
      `DELETE FROM categories
       WHERE user_id = ? AND NOT EXISTS (
         SELECT 1 FROM subscriptions s WHERE s.category_id = categories.id
       )`
    )
    .run(userId)
}
