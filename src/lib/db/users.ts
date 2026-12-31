import type { SQLOutputValue } from 'node:sqlite'
import { removeAbandonedFeeds } from '@/lib/db/abandonedFeeds'
import { getDb } from '@/lib/db/client'
import { deleteLoginChallenges } from '@/lib/db/loginChallenges'
import { addPresetTemplates } from '@/lib/db/notificationTemplates'
import { deleteAllSessions } from '@/lib/db/sessions'
import type { User, UserRole } from '@/types/auth'
import type { ManagedUser, UserChanges, UserDraft } from '@/types/users'

type Credentials = { id: number; passwordHash: string }

export const hasUsers = () =>
  getDb().prepare('SELECT 1 FROM users LIMIT 1').get() !== undefined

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

const addStartData = (id: number) => {
  addPresetTemplates(id)
  return id
}

/**
 * Must run in a transaction.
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
  return row ? addStartData(Number(row.id)) : null
}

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
  deleteLoginChallenges(id)
}

const toManagedUser = (row: Record<string, SQLOutputValue>): ManagedUser => ({
  id: Number(row.id),
  name: String(row.name),
  email: String(row.email),
  role: row.role as UserRole,
  isDisabled: row.disabled_at !== null,
  hasPassword: row.password_hash !== '',
  needsNewLink:
    row.password_hash === '' && Number(row.link_expires_at) <= Date.now(),
})

const SELECT_MANAGED = `SELECT u.*, l.expires_at AS link_expires_at
  FROM users u LEFT JOIN password_links l ON l.user_id = u.id`

export const getManagedUsers = () =>
  getDb()
    .prepare(`${SELECT_MANAGED} ORDER BY u.name COLLATE NOCASE, u.id`)
    .all()
    .map(toManagedUser)

export const countUsers = () =>
  Number(getDb().prepare('SELECT COUNT(*) AS count FROM users').get()?.count)

export const getManagedUser = (id: number) => {
  const row = getDb().prepare(`${SELECT_MANAGED} WHERE u.id = ?`).get(id)
  return row ? toManagedUser(row) : null
}

/** Must run in a transaction. */
export const addUser = ({ name, email, role }: UserDraft) => {
  const row = getDb()
    .prepare(
      `INSERT OR IGNORE INTO users
         (email, name, password_hash, role, created_at)
       VALUES (?, ?, '', ?, ?)
       RETURNING id`
    )
    .get(email, name, role, Date.now())
  return row ? addStartData(Number(row.id)) : null
}

/** Must run in a transaction. */
export const changeUserAccess = (
  id: number,
  { role, isDisabled }: UserChanges
) => {
  getDb()
    .prepare(
      `UPDATE users SET role = ?,
         disabled_at = CASE WHEN ? THEN COALESCE(disabled_at, ?) END
       WHERE id = ?`
    )
    .run(role, isDisabled ? 1 : 0, Date.now(), id)
  if (isDisabled) {
    deleteAllSessions(id)
  }
}

/** Must run in a transaction. */
export const deleteUser = (id: number) => {
  getDb().prepare('DELETE FROM users WHERE id = ?').run(id)
  removeAbandonedFeeds()
}
