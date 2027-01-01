import { DAY_MS } from '@/constants/time'

export const SUGGESTIONS_INTERVAL_MS = DAY_MS
export const MAX_SUGGESTIONS_PER_USER = 100

/** One of them is enough. */
export const MIN_LINKING_FEEDS = 2
export const MIN_LINKING_ARTICLES = 5

/** For the whole server, since every site gets several requests. */
export const SITES_CHECKED_PER_RUN = 10
export const SITE_CHECK_INTERVAL_MS = 90 * DAY_MS
/** When the site did not answer, which may be the fault of the server. */
export const SITE_RETRY_INTERVAL_MS = 7 * DAY_MS
