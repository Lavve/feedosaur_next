import { DAY_MS, HOUR_MS } from '@/constants/time'
import type { CleanupSettings } from '@/types/cleanup'

export const DEFAULT_CLEANUP_SETTINGS: CleanupSettings = {
  readDays: 30,
  unreadDays: 90,
  keptBackups: 3,
}

export const CLEANUP_CHOICES = {
  readDays: [7, 30, 90, null],
  unreadDays: [30, 90, 180, null],
  keptBackups: [1, 3, 5, 10, null],
} as const satisfies Record<keyof CleanupSettings, (number | null)[]>

export const CLEANUP_INTERVAL_MS = DAY_MS

export const CLEANUP_CHECK_MS = HOUR_MS

/** Small batches, so that the app never has to wait long to save something. */
export const CLEANUP_BATCH_SIZE = 500

/**
 * A removed article is forgotten when the feed has not listed it for this long.
 * Some feeds lose articles for a while and then list them again.
 */
export const FORGET_REMOVED_AFTER_MS = 30 * DAY_MS
