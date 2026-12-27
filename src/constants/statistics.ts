import { DAY_MS } from '@/constants/time'

export const STATISTICS_DAYS = 30
export const MAX_FEEDS_IN_STATISTICS = 5
export const BUSIEST_FEEDS = 5

/** It reads the whole database, so the worker does it and saves the result. */
export const STORAGE_INTERVAL_MS = DAY_MS

export const STORAGE_PARTS = [
  'articles',
  'search',
  'icons',
  'other',
  'free',
] as const

export const LOW_DISK_BYTES = 1000 ** 3
