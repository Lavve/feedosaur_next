import { statfsSync } from 'node:fs'
import { STORAGE_INTERVAL_MS } from '@/constants/statistics'
import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { getDataDir, getDb } from '@/lib/db/client'
import type { StorageUse } from '@/types/statistics'

const STORAGE_KEY = 'statistics.storage'

export const getStorageUse = () =>
  getAppSetting<StorageUse>(STORAGE_KEY) ?? null

export const isStorageMeasureDue = () =>
  Date.now() - (getStorageUse()?.measuredAt ?? 0) >= STORAGE_INTERVAL_MS

export const measureStorage = () => {
  const db = getDb()
  const parts: StorageUse['parts'] = {
    articles: 0,
    search: 0,
    icons: 0,
    other: 0,
    free: 0,
  }
  const rows = db
    .prepare(
      `SELECT CASE
         WHEN name GLOB 'article_search*' THEN 'search'
         WHEN name = 'articles' OR name GLOB 'articles_*'
           OR name GLOB 'sqlite_autoindex_articles_*' THEN 'articles'
         WHEN name = 'feed_icons' THEN 'icons'
         ELSE 'other'
       END AS part, SUM(pgsize) AS bytes
       FROM dbstat WHERE aggregate = TRUE GROUP BY part`
    )
    .all()
  for (const row of rows) {
    parts[row.part as keyof typeof parts] = Number(row.bytes)
  }
  const free = db
    .prepare(
      `SELECT freelist_count * page_size AS bytes
       FROM pragma_freelist_count, pragma_page_size`
    )
    .get()
  parts.free = Number(free?.bytes)
  setAppSetting(STORAGE_KEY, { measuredAt: Date.now(), parts })
}

export const getDatabaseSize = () => {
  const row = getDb()
    .prepare(
      `SELECT page_count * page_size AS bytes
       FROM pragma_page_count, pragma_page_size`
    )
    .get()
  return Number(row?.bytes)
}

/** Null where the system does not tell. */
export const getFreeDiskSpace = () => {
  try {
    const { bavail, bsize } = statfsSync(getDataDir())
    return bavail * bsize
  } catch {
    return null
  }
}
