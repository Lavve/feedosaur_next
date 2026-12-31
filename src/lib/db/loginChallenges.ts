import { LOGIN_CHALLENGE_LIFETIME_MS } from '@/constants/auth'
import { createToken, hashToken } from '@/lib/auth/token'
import { getDb } from '@/lib/db/client'
import type { User } from '@/types/auth'

/** For a user who has given the right password, and has the code left. */
export const createLoginChallenge = (userId: number) => {
  const db = getDb()
  const now = Date.now()
  const token = createToken()
  db.prepare('DELETE FROM login_challenges WHERE expires_at <= ?').run(now)
  db.prepare(
    `INSERT INTO login_challenges (token_hash, user_id, expires_at)
     VALUES (?, ?, ?)`
  ).run(hashToken(token), userId, now + LOGIN_CHALLENGE_LIFETIME_MS)
  return token
}

export const getLoginChallengeUser = (
  token: string
): Pick<User, 'id' | 'email'> | null => {
  const row = getDb()
    .prepare(
      `SELECT u.id, u.email FROM login_challenges c
       JOIN users u ON u.id = c.user_id
       WHERE c.token_hash = ? AND c.expires_at > ? AND u.disabled_at IS NULL`
    )
    .get(hashToken(token), Date.now())
  return row ? { id: Number(row.id), email: String(row.email) } : null
}

export const deleteLoginChallenges = (userId: number) => {
  getDb().prepare('DELETE FROM login_challenges WHERE user_id = ?').run(userId)
}
