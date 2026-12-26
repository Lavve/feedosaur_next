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

/** "Fetch new articles" skips feeds that were fetched more recently than this. */
export const FETCH_NOW_MIN_AGE_MS = MINUTE_MS
export const FETCH_NOW_POLL_MS = 1000
export const FETCH_NOW_MAX_WAIT_MS = 45_000
export const WORKER_CONCURRENCY = 5
export const WORKER_HEARTBEAT_MS = 5 * MINUTE_MS

/** Automatic interval: the more a feed publishes in a week, the more often. */
export const AUTO_INTERVALS = [
  { minPerWeek: 35, intervalMs: 15 * MINUTE_MS },
  { minPerWeek: 3, intervalMs: 30 * MINUTE_MS },
  { minPerWeek: 1, intervalMs: HOUR_MS },
  { minPerWeek: 0, intervalMs: 3 * HOUR_MS },
] as const
export const AUTO_INTERVAL_WINDOW_MS = 7 * DAY_MS

/** What the user can choose instead of the automatic interval. */
export const FETCH_INTERVALS_MINUTES = [15, 30, 60, 180, 360, 720, 1440]

/** A failing feed is tried less and less often, but at least once a day. */
export const ERROR_BASE_INTERVAL_MS = 15 * MINUTE_MS
export const MAX_INTERVAL_MS = DAY_MS

/** With fewer, it is quicker to look than to type. */
export const MIN_FEEDS_TO_FIND = 8

/** A feed that has been silent for this long may have been abandoned. */
export const QUIET_AFTER_MS = 90 * DAY_MS

/** The worker is thought to have stopped after three missed heartbeats. */
export const WORKER_MISSING_AFTER_MS = 3 * WORKER_HEARTBEAT_MS

export const OPML_MAX_BYTES = 900 * 1024
export const OPML_MAX_FEEDS = 2000

/** Tried when a site does not say where its feed is. */
export const COMMON_FEED_PATHS = [
  '/feed',
  '/rss',
  '/rss.xml',
  '/feed.xml',
  '/atom.xml',
  '/index.xml',
]
export const MAX_FEED_CANDIDATES = 8

/** Embedded players that are allowed in articles. */
export const ALLOWED_IFRAME_HOSTS = [
  'www.youtube.com',
  'www.youtube-nocookie.com',
  'youtube.com',
  'player.vimeo.com',
]
