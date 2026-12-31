// Sets a new password and signs the user out everywhere.
// Usage: DATA_DIR=/path/to/data node scripts/reset-password.mjs you@example.com
// Add --turn-off-two-step for someone who has lost the authenticator app.

import { existsSync } from 'node:fs'
import path from 'node:path'
import { createInterface } from 'node:readline/promises'
import { DatabaseSync } from 'node:sqlite'
import { Writable } from 'node:stream'
import { PASSWORD_MIN_LENGTH } from '../src/constants/auth.ts'
import { hashPassword } from '../src/lib/auth/password.ts'

const fail = message => {
  console.error(message)
  process.exit(1)
}

const askHidden = async question => {
  process.stdout.write(question)
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() })
  const input = createInterface({
    input: process.stdin,
    output: silent,
    terminal: process.stdin.isTTY,
  })
  const answer = await input.question('')
  input.close()
  process.stdout.write('\n')
  return answer
}

const TURN_OFF_TWO_STEP = '--turn-off-two-step'
const options = process.argv.slice(2)
const email = options.find(option => !option.startsWith('--'))
const unknown = options.find(
  option => option !== email && option !== TURN_OFF_TWO_STEP
)
if (unknown) {
  fail(`Unknown option ${unknown}. Nothing was changed.`)
}
if (!email) {
  fail('Usage: node scripts/reset-password.mjs you@example.com [--turn-off-two-step]')
}

const file = path.resolve(process.env.DATA_DIR ?? 'data', 'feedosaur.db')
if (!existsSync(file)) {
  fail(`No database at ${file}. Set DATA_DIR to the folder that holds it.`)
}

const db = new DatabaseSync(file, { timeout: 5000 })
const user = db.prepare('SELECT id, name FROM users WHERE email = ?').get(email)
if (!user) {
  fail(`No user with the email ${email}`)
}

const password = await askHidden(`New password for ${user.name} (not shown): `)
if (password.length < PASSWORD_MIN_LENGTH) {
  fail(`Use at least ${PASSWORD_MIN_LENGTH} characters. Nothing was changed.`)
}

db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
  await hashPassword(password),
  user.id
)
db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id)
db.prepare('DELETE FROM login_challenges WHERE user_id = ?').run(user.id)
if (options.includes(TURN_OFF_TWO_STEP)) {
  db.prepare('DELETE FROM two_step_logins WHERE user_id = ?').run(user.id)
}
const hasTwoStep = db
  .prepare('SELECT 1 FROM two_step_logins WHERE user_id = ?')
  .get(user.id)
db.close()
console.log('The password was changed. All devices are signed out.')
console.log(
  hasTwoStep
    ? `Two-step sign-in is still on. Add ${TURN_OFF_TWO_STEP} to turn it off.`
    : 'Two-step sign-in is off.'
)
