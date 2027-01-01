import { DAY_MS, HOUR_MS, MINUTE_MS } from '@/constants/time'

export const FETCH_TIMEOUT_MS = 20_000
export const FETCH_MAX_BYTES = 10 * 1024 * 1024
export const FETCH_MAX_REDIRECTS = 5
export const MAX_ARTICLES_PER_FETCH = 500

/**
 * How often the worker looks for feeds that are due. Short, since the user may
 * be waiting for "Fetch new articles". It only reads, so it wears no disk.
 */
export const WORKER_POLL_MS = 2000
export const WORKER_PAUSE_AFTER_ERROR_MS = 15_000

export const FETCH_NOW_MIN_AGE_MS = MINUTE_MS
export const FETCH_NOW_POLL_MS = 1000
export const FETCH_NOW_MAX_WAIT_MS = 45_000
export const FETCH_MESSAGE_DELAY_MS = 1000
export const WORKER_CONCURRENCY = 5
export const WORKER_HEARTBEAT_MS = 5 * MINUTE_MS

export const AUTO_INTERVALS = [
  { minPerWeek: 35, intervalMs: 15 * MINUTE_MS },
  { minPerWeek: 3, intervalMs: 30 * MINUTE_MS },
  { minPerWeek: 1, intervalMs: HOUR_MS },
  { minPerWeek: 0, intervalMs: 3 * HOUR_MS },
] as const
export const AUTO_INTERVAL_WINDOW_MS = 7 * DAY_MS

export const FETCH_INTERVALS_MINUTES = [15, 30, 60, 180, 360, 720, 1440]

export const ERROR_BASE_INTERVAL_MS = 15 * MINUTE_MS
/** Once is often only the server that had no network for a moment. */
export const FAILING_AFTER_ERRORS = 2
export const MAX_INTERVAL_MS = DAY_MS

export const FEED_NAME_MAX_LENGTH = 100

export const MIN_FEEDS_TO_FIND = 8

export const QUIET_AFTER_MS = 90 * DAY_MS

export const WORKER_MISSING_AFTER_MS = 3 * WORKER_HEARTBEAT_MS

export const OPML_MAX_BYTES = 900 * 1024
export const OPML_MAX_FEEDS = 2000

export const COMMON_FEED_PATHS = [
  '/feed',
  '/rss',
  '/rss.xml',
  '/feed.xml',
  '/atom.xml',
  '/index.xml',
]
export const MAX_FEED_CANDIDATES = 8

export const ALLOWED_IFRAME_HOSTS = [
  'www.youtube.com',
  'www.youtube-nocookie.com',
  'youtube.com',
  'player.vimeo.com',
]

/** How long articles can stay unread, for each feed. */
export const READ_AFTER_DAYS = [1, 2, 3, 7, 14, 30, 90]
