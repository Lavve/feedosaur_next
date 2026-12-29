import {
  API_KEY_START,
  API_KEY_TOUCH_INTERVAL_MS,
  API_KEY_VISIBLE_LENGTH,
} from '@/constants/api'
import { createToken, hashToken } from '@/lib/auth/token'
import { getDb } from '@/lib/db/client'
import type { ApiCaller, ApiKey, ApiKeyAccess } from '@/types/apiKeys'
import type { UserRole } from '@/types/auth'

export const createApiKey = (
  userId: number,
  { name, access }: Pick<ApiKey, 'name' | 'access'>
) => {
  const key = API_KEY_START + createToken()
  getDb()
    .prepare(
      `INSERT INTO api_keys
         (user_id, name, key_prefix, key_hash, access, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      name,
      key.slice(0, API_KEY_VISIBLE_LENGTH),
      hashToken(key),
      access,
      Date.now()
    )
  return key
}

export const getApiCaller = (key: string): ApiCaller | null => {
  const db = getDb()
  const now = Date.now()
  const row = db
    .prepare(
      `SELECT k.id AS key_id, k.name AS key_name, k.access, k.last_used_at,
         u.id, u.email, u.name, u.role
       FROM api_keys k
       JOIN users u ON u.id = k.user_id
       WHERE k.key_hash = ? AND u.disabled_at IS NULL`
    )
    .get(hashToken(key))
  if (!row) {
    return null
  }
  if (now - Number(row.last_used_at ?? 0) > API_KEY_TOUCH_INTERVAL_MS) {
    db.prepare('UPDATE api_keys SET last_used_at = ? WHERE id = ?').run(
      now,
      row.key_id
    )
  }
  return {
    user: {
      id: Number(row.id),
      email: String(row.email),
      name: String(row.name),
      role: row.role as UserRole,
    },
    key: {
      id: Number(row.key_id),
      name: String(row.key_name),
      access: row.access as ApiKeyAccess,
    },
  }
}

export const getApiKeys = (userId: number): ApiKey[] =>
  getDb()
    .prepare(
      `SELECT id, name, access, key_prefix, created_at, last_used_at
       FROM api_keys WHERE user_id = ? ORDER BY name COLLATE NOCASE, id`
    )
    .all(userId)
    .map(row => ({
      id: Number(row.id),
      name: String(row.name),
      access: row.access as ApiKeyAccess,
      start: String(row.key_prefix),
      createdAt: Number(row.created_at),
      lastUsedAt: row.last_used_at === null ? null : Number(row.last_used_at),
    }))

export const countApiKeys = (userId: number) =>
  Number(
    getDb()
      .prepare('SELECT COUNT(*) AS count FROM api_keys WHERE user_id = ?')
      .get(userId)?.count
  )

export const deleteApiKey = (userId: number, id: number) => {
  getDb()
    .prepare('DELETE FROM api_keys WHERE id = ? AND user_id = ?')
    .run(id, userId)
}
