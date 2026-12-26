import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { runMigrations } from '@/lib/db/migrate'

const REAL_FOLDER = path.resolve('db/migrations')
const FILES = readdirSync(REAL_FOLDER).sort()

let folder = ''
let db: DatabaseSync

const migrate = () => runMigrations(db, folder)
const addFiles = (files: string[]) => {
  for (const file of files) {
    copyFileSync(
      path.join(REAL_FOLDER, file),
      path.join(folder, 'db/migrations', file)
    )
  }
}
const getSchema = () =>
  db
    .prepare(
      'SELECT sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY name'
    )
    .all()

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'feedosaur-test-'))
  mkdirSync(path.join(folder, 'db/migrations'), { recursive: true })
  vi.spyOn(process, 'cwd').mockReturnValue(folder)
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
  db = new DatabaseSync(path.join(folder, 'test.db'))
})

afterEach(() => {
  db.close()
  vi.restoreAllMocks()
  rmSync(folder, { recursive: true, force: true })
})

it('gives the same database one by one as all at once', () => {
  for (const file of FILES) {
    addFiles([file])
    migrate()
  }
  const oneByOne = getSchema()
  db.close()
  db = new DatabaseSync(path.join(folder, 'second.db'))
  migrate()
  expect(getSchema()).toEqual(oneByOne)
})

it('backs up a database before it is changed, but not a new one', () => {
  const getBackups = () =>
    readdirSync(folder).includes('backups')
      ? readdirSync(path.join(folder, 'backups'))
      : []
  addFiles(FILES.slice(0, -1))
  migrate()
  expect(getBackups()).toEqual([])
  addFiles(FILES.slice(-1))
  migrate()
  expect(getBackups()).toHaveLength(1)
  migrate()
  expect(getBackups()).toHaveLength(1)
})

it('refuses to go on when an old migration has been changed', () => {
  addFiles(FILES)
  migrate()
  writeFileSync(path.join(folder, 'db/migrations', FILES[0]), 'SELECT 1;')
  expect(migrate).toThrow('was changed after it was applied')
})

it('changes nothing when a migration fails', () => {
  addFiles(FILES)
  migrate()
  const before = getSchema()
  writeFileSync(
    path.join(folder, 'db/migrations/9999_broken.sql'),
    'CREATE TABLE eggs (id INTEGER); SELECT * FROM nests;'
  )
  expect(migrate).toThrow()
  expect(getSchema()).toEqual(before)
})
