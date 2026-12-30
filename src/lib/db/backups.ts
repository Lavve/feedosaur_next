import { existsSync, readdirSync, rmSync, statSync } from 'node:fs'
import path from 'node:path'
import { getDataDir } from '@/lib/db/client'

/** Named by backUp() in migrate.ts. Other files in the folder are left alone. */
const BACKUP_FILE = /^before-\d{4}_[a-z0-9_]+-(\d+)\.db$/

const getTime = (name: string) => Number(BACKUP_FILE.exec(name)?.[1])

const getNewestFirst = () => {
  const dir = path.join(getDataDir(), 'backups')
  return existsSync(dir)
    ? readdirSync(dir)
        .filter(name => BACKUP_FILE.test(name))
        .sort((a, b) => getTime(b) - getTime(a))
        .map(name => path.join(dir, name))
    : []
}

export const getBackups = () => {
  const files = getNewestFirst()
  const sizes = files.map(
    file => statSync(file, { throwIfNoEntry: false })?.size ?? 0
  )
  return {
    count: files.length,
    bytes: sizes.reduce((sum, size) => sum + size, 0),
  }
}

const getOldBackups = (keptCount: number | null) =>
  keptCount === null ? [] : getNewestFirst().slice(keptCount)

export const countOldBackups = (keptCount: number | null) =>
  getOldBackups(keptCount).length

export const removeOldBackups = (keptCount: number | null) => {
  const old = getOldBackups(keptCount)
  for (const file of old) {
    rmSync(file, { force: true })
  }
  return old.length
}
