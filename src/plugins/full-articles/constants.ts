import { HOUR_MS } from '@/constants/time'

export const PAGE_MAX_BYTES = 5 * 1024 * 1024
export const CHECK_INTERVAL_MS = 10_000
export const MAX_SITES_AT_ONCE = 3
export const PAUSE_BETWEEN_PAGES_MS = 2000

export const RETRY_DELAYS_MS = [HOUR_MS, 6 * HOUR_MS]
export const SITE_PAUSE_MS = HOUR_MS
