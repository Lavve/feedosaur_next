// Sets a new password and signs the user out everywhere.
// Usage: DATA_DIR=/path/to/data node scripts/reset-password.mjs you@example.com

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

const email = process.argv[2]
if (!email) {
  fail('Usage: node scripts/reset-password.mjs you@example.com')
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
db.close()
console.log('The password was changed. All devices are signed out.')
