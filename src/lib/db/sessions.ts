import { createHash, randomBytes } from 'node:crypto'
import {
  SESSION_LIFETIME_MS,
  SESSION_TOUCH_INTERVAL_MS,
} from '@/constants/auth'
import { getDb } from '@/lib/db/client'
import type { Device, User, UserRole } from '@/types/auth'

const TOKEN_LENGTH = 32

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex')

/** Returns the token for the cookie. Only its hash is stored. */
export const createSession = (userId: number, deviceName: string | null) => {
  const db = getDb()
  const now = Date.now()
  const token = randomBytes(TOKEN_LENGTH).toString('base64url')
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now)
  db.prepare(
    `INSERT INTO sessions
       (token_hash, user_id, device_name, created_at, last_seen_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    hashToken(token),
    userId,
    deviceName,
    now,
    now,
    now + SESSION_LIFETIME_MS
  )
  return token
}

export const getSessionUser = (token: string): User | null => {
  const db = getDb()
  const now = Date.now()
  const tokenHash = hashToken(token)
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, s.last_seen_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ? AND u.disabled_at IS NULL`
    )
    .get(tokenHash, now)
  if (!row) {
    return null
  }
  if (now - Number(row.last_seen_at) > SESSION_TOUCH_INTERVAL_MS) {
    db.prepare(
      'UPDATE sessions SET last_seen_at = ?, expires_at = ? WHERE token_hash = ?'
    ).run(now, now + SESSION_LIFETIME_MS, tokenHash)
  }
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role as UserRole,
  }
}

export const deleteSession = (token: string) => {
  getDb()
    .prepare('DELETE FROM sessions WHERE token_hash = ?')
    .run(hashToken(token))
}

/** The most recently used first, after the one that asks. */
export const getUserDevices = (
  userId: number,
  currentToken: string
): Device[] => {
  const currentHash = hashToken(currentToken)
  return getDb()
    .prepare(
      `SELECT token_hash, device_name, created_at, last_seen_at
       FROM sessions WHERE user_id = ? AND expires_at > ?
       ORDER BY token_hash = ? DESC, last_seen_at DESC`
    )
    .all(userId, Date.now(), currentHash)
    .map(row => ({
      // Safe to show: nobody can sign in with the hash
      id: String(row.token_hash),
      name: row.device_name === null ? null : String(row.device_name),
      createdAt: Number(row.created_at),
      lastSeenAt: Number(row.last_seen_at),
      isCurrent: row.token_hash === currentHash,
    }))
}

export const deleteUserSession = (userId: number, id: string) => {
  getDb()
    .prepare('DELETE FROM sessions WHERE token_hash = ? AND user_id = ?')
    .run(id, userId)
}

export const deleteOtherSessions = (userId: number, currentToken: string) => {
  getDb()
    .prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?')
    .run(userId, hashToken(currentToken))
}
