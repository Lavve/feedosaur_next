import type { CORNER_ACTIONS, SWIPE_ACTIONS } from '@/constants/swipe'
import type {
  CLOCK_FORMATS,
  DATE_FORMATS,
  LIST_DENSITIES,
  STEP_BUTTONS,
  STEP_BUTTONS_POSITIONS,
  TIME_STYLES,
} from '@/constants/userSettings'
import type { Locale } from '@/i18n/locales'
import type { ArticleOrder } from '@/types/articles'
import type { Appearance } from '@/types/theme'

export type SwipeAction = (typeof SWIPE_ACTIONS)[number]

export type CornerAction = (typeof CORNER_ACTIONS)[number]

export type ArticleAction = Exclude<CornerAction, 'nothing'> | 'filter'

export type ArticleButtons = {
  corner: CornerAction
  below: ArticleAction[]
}

export type ListDensity = (typeof LIST_DENSITIES)[number]

export type StepButtons = (typeof STEP_BUTTONS)[number]

export type StepButtonsPosition = (typeof STEP_BUTTONS_POSITIONS)[number]

export type TimeStyle = (typeof TIME_STYLES)[number]

export type DateFormat = (typeof DATE_FORMATS)[number]

export type ClockFormat = (typeof CLOCK_FORMATS)[number]

export type DateStyle = { dateFormat: DateFormat; clockFormat: ClockFormat }

export type TimeSettings = DateStyle & {
  timeStyle: TimeStyle
  loadedAt: number
}

/** What is on the page Settings → Articles. */
export type ReadingSettings = {
  newFeedUnreadDays: number
  swipeLeft: SwipeAction
  swipeRight: SwipeAction
  cornerButton: CornerAction
  hasReadButton: boolean
  hasSaveButton: boolean
  hasFilterButton: boolean
  hasOpenButton: boolean
  hasSummaryButton: boolean
  asksBeforeSummary: boolean
  stepButtons: StepButtons
  stepButtonsPosition: StepButtonsPosition
  hasSmoothScroll: boolean
  marksReadOnScroll: boolean
  hasPullToRefresh: boolean
  timeStyle: TimeStyle
  showsUnreadOutside: boolean
  keepsUnreadUntilHeard: boolean
  playsNextEpisode: boolean
}

export type UserSettings = Appearance &
  ReadingSettings &
  DateStyle & {
    articleOrder: ArticleOrder
    listDensity: ListDensity
    language: Locale | null
    playbackSpeed: number
    hasVibration: boolean
    /** How long events are kept after they were read. */
    eventDays: number
  }
