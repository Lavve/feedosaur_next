import { getDb } from '@/lib/db/client'

export const getCategoryNames = (userId: number) =>
  getDb()
    .prepare(
      'SELECT name FROM categories WHERE user_id = ? ORDER BY position, name'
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
