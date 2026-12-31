import { randomBytes } from 'node:crypto'
import { RECOVERY_CODE_COUNT } from '@/constants/auth'
import { encodeBase32 } from '@/lib/auth/base32'
import { findCodeStep } from '@/lib/auth/oneTimeCode'
import { hashToken } from '@/lib/auth/token'
import { getDb } from '@/lib/db/client'
import type { TwoStepStatus } from '@/types/auth'

const RECOVERY_CODE_LENGTH = 10
const RECOVERY_CODE_BYTES = 7

const createRecoveryCode = () =>
  encodeBase32(randomBytes(RECOVERY_CODE_BYTES)).slice(0, RECOVERY_CODE_LENGTH)

export const hasTwoStepLogin = (userId: number) =>
  getDb()
    .prepare('SELECT 1 FROM two_step_logins WHERE user_id = ?')
    .get(userId) !== undefined

/**
 * Must run in a transaction.
 * Returns the new codes, which cannot be read again. The old ones stop working.
 */
export const replaceRecoveryCodes = (userId: number) => {
  const db = getDb()
  const codes = Array.from({ length: RECOVERY_CODE_COUNT }, createRecoveryCode)
  db.prepare('DELETE FROM recovery_codes WHERE user_id = ?').run(userId)
  const insert = db.prepare(
    'INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?)'
  )
  for (const code of codes) {
    insert.run(userId, hashToken(code))
  }
  return codes.map(code => `${code.slice(0, 5)}-${code.slice(5)}`)
}

export const getTwoStepStatus = (userId: number): TwoStepStatus | null => {
  const row = getDb()
    .prepare(
      `SELECT created_at,
         (SELECT COUNT(*) FROM recovery_codes c WHERE c.user_id = t.user_id)
           AS codes_left
       FROM two_step_logins t WHERE user_id = ?`
    )
    .get(userId)
  return row
    ? { since: Number(row.created_at), codesLeft: Number(row.codes_left) }
    : null
}

/**
 * Must run in a transaction.
 * `step` is the one of the code that the user confirmed with. Returns the
 * recovery codes, or null when it is already on.
 */
export const turnOnTwoStepLogin = (
  userId: number,
  secret: string,
  step: number
) => {
  const { changes } = getDb()
    .prepare(
      `INSERT OR IGNORE INTO two_step_logins
         (user_id, secret, last_step, created_at)
       VALUES (?, ?, ?, ?)`
    )
    .run(userId, secret, step, Date.now())
  return changes > 0 ? replaceRecoveryCodes(userId) : null
}

export const turnOffTwoStepLogin = (userId: number) => {
  getDb().prepare('DELETE FROM two_step_logins WHERE user_id = ?').run(userId)
}

/**
 * Takes a code from the app or a recovery code, which then cannot be used
 * again. Call `registerCodeAttempt()` first.
 */
export const takeLoginCode = (userId: number, input: string) => {
  const db = getDb()
  const code = input.replace(/[\s-]/g, '').toUpperCase()
  const row = db
    .prepare('SELECT secret FROM two_step_logins WHERE user_id = ?')
    .get(userId)
  if (!row) {
    return false
  }
  const step = findCodeStep(String(row.secret), code)
  const { changes } =
    step === null
      ? db
          .prepare(
            'DELETE FROM recovery_codes WHERE user_id = ? AND code_hash = ?'
          )
          .run(userId, hashToken(code))
      : db
          .prepare(
            `UPDATE two_step_logins SET last_step = ?
             WHERE user_id = ? AND last_step < ?`
          )
          .run(step, userId, step)
  return changes > 0
}
