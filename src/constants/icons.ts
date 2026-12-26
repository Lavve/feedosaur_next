import { DAY_MS } from '@/constants/time'

/** Sites change their icon now and then. */
export const ICON_CHECK_INTERVAL_MS = 30 * DAY_MS
/** The site may only have been down. */
export const ICON_RETRY_INTERVAL_MS = 3 * DAY_MS

export const ICON_MAX_BYTES = 100 * 1024
/** A page has its icons at the start. */
export const ICON_PAGE_MAX_BYTES = 5 * 1024 * 1024
export const ICON_MAX_CANDIDATES = 4

/** How many the worker takes at a time, so that feeds do not have to wait. */
export const ICONS_PER_BATCH = 5
