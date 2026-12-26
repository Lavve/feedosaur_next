import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { runMigrations } from '@/lib/db/migrate'

const DB_FILE = 'feedosaur.db'
const BUSY_TIMEOUT_MS = 5000

/** Survives hot reload in development, which would otherwise leak connections. */
const store = globalThis as typeof globalThis & { feedosaurDb?: DatabaseSync }

const getDataDir = () => {
  if (process.env.DATA_DIR) {
    return path.resolve(process.env.DATA_DIR)
  }
  if (process.env.NODE_ENV === 'production') {
    // A default inside the app folder would be deleted by the next deploy
    throw new Error(
      'DATA_DIR is not set. Point it to a folder for the database.'
    )
  }
  return path.resolve('data')
}

export const getDb = (): DatabaseSync => {
  if (store.feedosaurDb) {
    return store.feedosaurDb
  }
  const dataDir = getDataDir()
  mkdirSync(dataDir, { recursive: true })

  const db = new DatabaseSync(path.join(dataDir, DB_FILE), {
    enableForeignKeyConstraints: true,
    timeout: BUSY_TIMEOUT_MS,
  })
  try {
    // Lets the worker write while the app reads
    db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;')
    runMigrations(db, dataDir)
  } catch (error) {
    db.close()
    throw error
  }
  store.feedosaurDb = db
  return db
}

/** Everything in the callback is saved, or nothing if it throws. */
export const transaction = <T>(callback: () => T): T => {
  const db = getDb()
  // Takes the write lock at once, so it can wait instead of failing halfway
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = callback()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export const closeDb = () => {
  store.feedosaurDb?.close()
  store.feedosaurDb = undefined
}
