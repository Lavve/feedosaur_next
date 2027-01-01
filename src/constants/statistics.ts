import { DAY_MS, MINUTE_MS } from '@/constants/time'

export const STATISTICS_DAYS = 30
export const FEEDS_TO_CHECK_SHOWN = 5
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

/** Many feeds are often due at once, and that is no delay. */
export const QUEUE_SHOWN_AFTER_MS = 5 * MINUTE_MS

export const LOW_DISK_BYTES = 1000 ** 3
