import { DAY_MS, HOUR_MS, MINUTE_MS } from '@/constants/time'

/** Saved in the database. */
export const TARGET_KINDS = [
  'device',
  'ntfy',
  'telegram',
  'discord',
  'slack',
  'webhook',
] as const
export const TARGET_STEPS = [1, 2, 3] as const
export const NOTIFICATION_EVENTS = [
  'article',
  'filter',
  'feed',
  'signin',
  'update',
  'plugin',
  'member',
  'cleanup',
  'problem',
] as const

/** Those of the server are only for administrators. */
export const EVENT_GROUPS = {
  articles: ['article', 'filter'],
  feeds: ['feed'],
  account: ['signin'],
  server: ['update', 'plugin', 'member', 'cleanup', 'problem'],
} as const satisfies Record<string, (typeof NOTIFICATION_EVENTS)[number][]>

/** Saved in the database. Where the new articles of a template come from. */
export const ARTICLE_SOURCES = ['all', 'feeds', 'categories'] as const

/** Saved in the database. The shortest time between two about new articles. */
export const ARTICLE_FREQUENCIES = { now: 0, hour: HOUR_MS, day: DAY_MS }

/** In minutes. Saved in the database as minutes after midnight. */
export const SEND_TIME_STEP = 30
export const DEFAULT_SEND_MINUTE = 7 * 60

/** What every user starts with. The texts are in notifications.sent.presets. */
export const TEMPLATE_PRESETS = {
  filter: { event: 'filter', isEnabled: true },
  article: { event: 'article', isEnabled: false },
  summary: { event: 'article', isEnabled: false, frequency: 'day' },
  feed: { event: 'feed', isEnabled: true },
  update: { event: 'update', isEnabled: true },
  problem: { event: 'problem', isEnabled: true },
  count: { event: 'filter', isEnabled: false },
  short: { event: 'filter', isEnabled: false },
} as const satisfies Record<
  string,
  {
    event: (typeof NOTIFICATION_EVENTS)[number]
    isEnabled: boolean
    frequency?: keyof typeof ARTICLE_FREQUENCIES
  }
>

/** Fit in every template, and are less often needed. */
export const SHARED_VARIABLES = [
  'unread',
  'date',
  'time',
  'appname',
  'appversion',
  'appurl',
] as const

export const TEMPLATE_VARIABLES = {
  article: [
    'count',
    'articles',
    'summary',
    'title',
    'feed',
    'category',
    'url',
    ...SHARED_VARIABLES,
  ],
  filter: [
    'filter',
    'count',
    'articles',
    'title',
    'feed',
    'category',
    'url',
    ...SHARED_VARIABLES,
  ],
  feed: ['count', 'feeds', 'feed', 'error', 'feedurl', ...SHARED_VARIABLES],
  signin: ['device', ...SHARED_VARIABLES],
  update: ['newversion', 'changes', 'releaseurl', ...SHARED_VARIABLES],
  plugin: ['count', 'plugins', 'plugin', 'pluginversion', ...SHARED_VARIABLES],
  member: ['member', ...SHARED_VARIABLES],
  cleanup: [
    'removedarticles',
    'removedbackups',
    'databasesize',
    'freespace',
    ...SHARED_VARIABLES,
  ],
  problem: ['problem', ...SHARED_VARIABLES],
} as const satisfies Record<(typeof NOTIFICATION_EVENTS)[number], string[]>

export const NTFY_SERVER = 'https://ntfy.sh'
export const NTFY_TOPIC = /^[\w-]{1,64}$/
export const TELEGRAM_API = 'https://api.telegram.org'
export const TELEGRAM_TOKEN = /^\d+:[\w-]+$/
export const TELEGRAM_MAX_BYTES = 1024 * 1024

/** The tags in the steps of messages/. */
export const TARGET_LINKS = {
  android: 'https://play.google.com/store/apps/details?id=io.heckel.ntfy',
  iphone: 'https://apps.apple.com/us/app/ntfy/id1625396347',
  botfather: 'https://t.me/BotFather',
  slack: 'https://api.slack.com/apps',
  fields:
    'https://github.com/Lavve/feedosaur_next/blob/main/docs/notifications.md#webhook',
} as const

export const HOME_ASSISTANT_ACTION = `action: notify.persistent_notification
data:
  title: "{{ trigger.json.title }}"
  message: "{{ trigger.json.text }}"`

/** Saved in the database, as the reason why nothing reaches a browser. */
export const DEVICE_GONE = 'device_gone'

export const TARGET_NAME_MAX_LENGTH = 60
export const TARGET_URL_MAX_LENGTH = 2000
export const MAX_TARGETS = 10

export const MAX_TEMPLATES = 20
export const TEMPLATE_NAME_MAX_LENGTH = 60
export const TEMPLATE_TITLE_MAX_LENGTH = 200
export const TEMPLATE_BODY_MAX_LENGTH = 1000

export const MESSAGE_TITLE_MAX_LENGTH = 200

/** In bytes, below what each service takes: a longer text is refused or cut. */
export const MESSAGE_MAX_BYTES = {
  device: 1000,
  ntfy: 3500,
  telegram: 3500,
  discord: 1700,
  slack: 3500,
  webhook: 10_000,
} as const satisfies Record<(typeof TARGET_KINDS)[number], number>

export const MAX_LISTED_ITEMS = 10
export const MAX_ITEMS_IN_DATA = 50

/** About two hours, since every attempt waits twice as long as the last. */
export const NOTIFY_AFTER_ERRORS = 4
export const FAILURES_WAIT_MS = 15 * MINUTE_MS

/** Feeds that are fetched at almost the same time share a message. */
export const ARTICLES_WAIT_MS = MINUTE_MS

export const DELIVERY_TIMEOUT_MS = 10_000
export const DELIVERY_BATCH_SIZE = 20

/** The wait after each failed attempt. After the last one it is given up. */
export const DELIVERY_RETRY_MS = [
  MINUTE_MS,
  5 * MINUTE_MS,
  30 * MINUTE_MS,
  2 * HOUR_MS,
]
export const DELIVERY_MAX_WAIT_MS = 2 * HOUR_MS
