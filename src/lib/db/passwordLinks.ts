import { PASSWORD_LINK_LIFETIME_MS } from '@/constants/auth'
import { createToken, hashToken } from '@/lib/auth/token'
import { getDb } from '@/lib/db/client'
import type { User } from '@/types/auth'

/** Returns the token for the link. An earlier link stops working. */
export const createPasswordLink = (userId: number) => {
  const token = createToken()
  getDb()
    .prepare(
      `INSERT INTO password_links (token_hash, user_id, expires_at)
       VALUES (?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET
         token_hash = excluded.token_hash, expires_at = excluded.expires_at`
    )
    .run(hashToken(token), userId, Date.now() + PASSWORD_LINK_LIFETIME_MS)
  return token
}

export const getPasswordLinkUser = (
  token: string
): Pick<User, 'id' | 'name' | 'email'> | null => {
  const row = getDb()
    .prepare(
      `SELECT u.id, u.name, u.email FROM password_links l
       JOIN users u ON u.id = l.user_id
       WHERE l.token_hash = ? AND l.expires_at > ? AND u.disabled_at IS NULL`
    )
    .get(hashToken(token), Date.now())
  return row
    ? { id: Number(row.id), name: String(row.name), email: String(row.email) }
    : null
}

/** Must run in a transaction. Returns null when the link no longer works. */
export const takePasswordLink = (token: string) => {
  const user = getPasswordLinkUser(token)
  if (user) {
    getDb().prepare('DELETE FROM password_links WHERE user_id = ?').run(user.id)
  }
  return user
}
