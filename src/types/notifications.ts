import type {
  ARTICLE_FREQUENCIES,
  ARTICLE_SOURCES,
  NOTIFICATION_EVENTS,
  TARGET_KINDS,
  TEMPLATE_PRESETS,
  TEMPLATE_VARIABLES,
} from '@/constants/notifications'
import type { Locale } from '@/i18n/locales'
import type { DateStyle } from '@/types/userSettings'

export type TargetKind = (typeof TARGET_KINDS)[number]
export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[number]
export type ArticleSource = (typeof ARTICLE_SOURCES)[number]
export type ArticleFrequency = keyof typeof ARTICLE_FREQUENCIES
export type TemplateVariable =
  (typeof TEMPLATE_VARIABLES)[NotificationEvent][number]

export type TargetDraft = {
  name: string
  kind: TargetKind
  url: string
}

/** What the user fills in. Only those of the chosen kind are used. */
export type TargetFields = {
  server: string
  topic: string
  username: string
  password: string
  token: string
  chatId: string
  url: string
}

export type TelegramChat = { id: string; name: string }

/** What the server cannot know on its own. */
export type TargetContext = {
  appUrl: string
  locale: Locale
}

export type NotificationTarget = TargetDraft &
  TargetContext & {
    id: number
    isEnabled: boolean
    errorCode: string | null
    hasWorked: boolean
  }

export type Template = { title: string; body: string }

export type TemplatePreset = NotificationEvent | keyof typeof TEMPLATE_PRESETS

/** Only the ids of the chosen source are saved. */
export type TemplateSource = {
  source: ArticleSource
  subscriptionIds: number[]
  categoryIds: number[]
}

export type TemplateDraft = Template &
  TemplateSource & {
    event: NotificationEvent
    name: string
    /** Null = all of them, also those that are added later. */
    targetIds: number[] | null
    /** Only used for new articles. */
    frequency: ArticleFrequency
    /** Minutes after midnight, or null when only the frequency decides. */
    sendMinute: number | null
    /** Only used for the clean-up: not sent when nothing was deleted. */
    skipsEmpty: boolean
  }

export type NotificationTemplate = TemplateSource &
  Pick<
    TemplateDraft,
    'event' | 'targetIds' | 'frequency' | 'sendMinute' | 'skipsEmpty'
  > & {
    id: number
    preset: TemplatePreset
    /** Null = as in the preset, in the language of the user. */
    name: string | null
    text: Template | null
    isEnabled: boolean
    sentAt: number | null
    filterCount: number
  }

/** About new articles, and it is time for it to send. */
export type DueTemplate = {
  userId: number
  template: NotificationTemplate
  notifiedAt: number | null
}

/** Why a template that is on sends nothing. */
export type TemplateProblem =
  'noTarget' | 'targetsOff' | 'noFilter' | 'noFeed' | 'noCategory'

export type TemplateSummary = {
  id: number
  event: NotificationEvent
  name: string
  isEnabled: boolean
  sentAt: number | null
  filterCount: number
  source: ArticleSource
  skipsEmpty: boolean
  /** The names of the chosen feeds or categories. */
  places: string[]
  /** Those that are on, or none when it is sent to all. */
  targets: Pick<NotificationTarget, 'name' | 'kind'>[]
  problem: TemplateProblem | null
}

export type TemplateOption = { id: number; name: string; isSending: boolean }

export type TemplateValues = Record<string, string>

export type NotifiedArticle = {
  title: string
  url: string | null
  feed: string
  category: string | null
  date: number
}

/** The articles are sorted with the newest first, and there is at least one. */
export type ArticleDetails = {
  event: 'article'
  articles: NotifiedArticle[]
  /** Made by AI. The list of titles takes its place when there is none. */
  summary: string | null
}

export type FilterDetails = Pick<ArticleDetails, 'articles'> & {
  event: 'filter'
  filterName: string
}

export type FailedFeed = {
  title: string
  url: string
  errorCode: string | null
}

/** There is at least one. */
export type FeedDetails = { event: 'feed'; feeds: FailedFeed[] }

export type UpdateDetails = {
  event: 'update'
  version: string
  changes: string[]
}

export type SignInDetails = { event: 'signin'; device: string | null }

/** There is at least one. */
export type PluginDetails = {
  event: 'plugin'
  plugins: { name: string; version: string }[]
}

export type MemberDetails = { event: 'member'; name: string }

export type CleanupDetails = {
  event: 'cleanup'
  articles: number
  backups: number
  databaseBytes: number
  freeBytes: number | null
}

export type ServerProblem =
  | { code: 'cleanup'; reason: string }
  | { code: 'disk'; freeBytes: number }
  | { code: 'plugin'; id: number; name: string; reason: string }

export type ProblemDetails = { event: 'problem'; problem: ServerProblem }

export type EventDetails =
  | ArticleDetails
  | FilterDetails
  | FeedDetails
  | SignInDetails
  | UpdateDetails
  | PluginDetails
  | MemberDetails
  | CleanupDetails
  | ProblemDetails

export type Notice = {
  details: EventDetails
  /** Null = all that are for the event. */
  templateIds: number[] | null
  /** Marked as read when the notification is opened. */
  eventIds?: number[]
}

export type MessageContext = {
  unread: number
  appUrl: string
  time: number
  eventIds?: number[]
}

export type Receiver = {
  kind: TargetKind
  locale: Locale
  dateStyle: DateStyle
  /** Null = the one of the server. */
  timeZone: string | null
}

export type Description = {
  /** How many the list can show, since it gets shorter if the text is long. */
  itemCount: number
  getValues: (shownCount: number) => TemplateValues
  /** Starts with / when it is in the app. */
  link: string | null
  data: Record<string, unknown>
}

export type Describe<T> = (details: T, receiver: Receiver) => Description

/** Saved in the database until it has been sent. */
export type NotificationMessage = Template & {
  link: string
  data: Record<string, unknown>
}

export type Delivery = {
  id: number
  targetId: number
  /** Null when it has been removed. */
  templateId: number | null
  kind: TargetKind
  url: string
  attempts: number
  message: NotificationMessage
}

export type ActionResult = { error: string | null }
