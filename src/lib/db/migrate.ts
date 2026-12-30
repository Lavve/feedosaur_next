import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

/** The app and the worker start at once, and one waits while the other backs up. */
const MIGRATION_TIMEOUT_MS = 60_000

type Migration = { name: string; sql: string; checksum: string }

const MIGRATION_FILE = /^\d{4}_[a-z0-9_]+\.sql$/

const readMigrations = (): Migration[] => {
  const dir = path.join(process.cwd(), 'db', 'migrations')
  return readdirSync(dir)
    .filter(name => MIGRATION_FILE.test(name))
    .sort()
    .map(name => {
      const sql = readFileSync(path.join(dir, name), 'utf8').replaceAll(
        '\r\n',
        '\n'
      )
      const checksum = createHash('sha256').update(sql).digest('hex')
      return { name, sql, checksum }
    })
}

const getApplied = (db: DatabaseSync) =>
  new Map(
    db
      .prepare('SELECT name, checksum FROM schema_migrations')
      .all()
      .map(row => [String(row.name), String(row.checksum)])
  )

const getPending = (db: DatabaseSync, migrations: Migration[]) => {
  const applied = getApplied(db)
  for (const { name, checksum } of migrations) {
    const appliedChecksum = applied.get(name)
    if (appliedChecksum && appliedChecksum !== checksum) {
      throw new Error(
        `Migration ${name} was changed after it was applied. Add a new migration instead.`
      )
    }
  }
  return {
    pending: migrations.filter(({ name }) => !applied.has(name)),
    isNewDatabase: applied.size === 0,
  }
}

const backUp = (db: DatabaseSync, dataDir: string, before: string) => {
  const source = db.location()
  if (!source) {
    return
  }
  const dir = path.join(dataDir, 'backups')
  mkdirSync(dir, { recursive: true })
  const file = path.join(dir, `before-${before}-${Date.now()}.db`)
  // It cannot run in the transaction that keeps the other process waiting
  const reader = new DatabaseSync(source, { readOnly: true })
  try {
    reader.prepare('VACUUM INTO ?').run(file)
  } finally {
    reader.close()
  }
}

export const runMigrations = (db: DatabaseSync, dataDir: string) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name        TEXT PRIMARY KEY,
      checksum    TEXT NOT NULL,
      applied_at  INTEGER NOT NULL
    ) STRICT
  `)

  const migrations = readMigrations()
  if (getPending(db, migrations).pending.length === 0) {
    return
  }

  const timeout = Number(db.prepare('PRAGMA busy_timeout').get()?.timeout)
  db.exec(`PRAGMA busy_timeout = ${MIGRATION_TIMEOUT_MS}; BEGIN IMMEDIATE`)
  try {
    // Read again under the lock: the other process may have been first
    const { pending, isNewDatabase } = getPending(db, migrations)
    if (pending.length > 0 && !isNewDatabase) {
      backUp(db, dataDir, path.parse(pending[0].name).name)
    }
    const insert = db.prepare(
      'INSERT INTO schema_migrations (name, checksum, applied_at) VALUES (?, ?, ?)'
    )
    for (const { name, sql, checksum } of pending) {
      db.exec(sql)
      insert.run(name, checksum, Date.now())
      console.log(`Applied migration ${name}`)
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  } finally {
    db.exec(`PRAGMA busy_timeout = ${timeout}`)
  }
}
