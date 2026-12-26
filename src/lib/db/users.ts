import { getDb } from '@/lib/db/client'
import type { User, UserRole } from '@/types/auth'

type Credentials = { id: number; passwordHash: string }

export const hasUsers = () =>
  getDb().prepare('SELECT 1 FROM users LIMIT 1').get() !== undefined

/** Users that are disabled are treated as unknown. */
export const getCredentials = (email: string): Credentials | null => {
  const row = getDb()
    .prepare(
      `SELECT id, password_hash FROM users
       WHERE email = ? AND disabled_at IS NULL`
    )
    .get(email)
  return row
    ? { id: Number(row.id), passwordHash: String(row.password_hash) }
    : null
}

/**
 * Creates the admin of a new installation. Returns null when a user already
 * exists; checked in the same statement, so two visitors cannot both succeed.
 */
export const createFirstAdmin = (
  user: Pick<User, 'name' | 'email'> & { passwordHash: string }
): number | null => {
  const role: UserRole = 'admin'
  const row = getDb()
    .prepare(
      `INSERT INTO users (email, name, password_hash, role, created_at)
       SELECT ?, ?, ?, ?, ?
       WHERE NOT EXISTS (SELECT 1 FROM users)
       RETURNING id`
    )
    .get(user.email, user.name, user.passwordHash, role, Date.now())
  return row ? Number(row.id) : null
}

/** Returns false when someone else has the email. */
export const changeUser = (
  id: number,
  { name, email }: Pick<User, 'name' | 'email'>
) =>
  getDb()
    .prepare('UPDATE OR IGNORE users SET name = ?, email = ? WHERE id = ?')
    .run(name, email, id).changes > 0

export const changePasswordHash = (id: number, passwordHash: string) => {
  getDb()
    .prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    .run(passwordHash, id)
}
