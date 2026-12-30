import type { SWIPE_ACTIONS } from '@/constants/swipe'
import type {
  LIST_DENSITIES,
  STEP_BUTTONS,
  STEP_BUTTONS_POSITIONS,
  TIME_STYLES,
} from '@/constants/userSettings'
import type { Locale } from '@/i18n/locales'
import type { ArticleOrder } from '@/types/articles'
import type { Appearance } from '@/types/theme'

export type SwipeAction = (typeof SWIPE_ACTIONS)[number]

export type ListDensity = (typeof LIST_DENSITIES)[number]

export type StepButtons = (typeof STEP_BUTTONS)[number]

export type StepButtonsPosition = (typeof STEP_BUTTONS_POSITIONS)[number]

export type TimeStyle = (typeof TIME_STYLES)[number]

export type TimeSettings = { timeStyle: TimeStyle; loadedAt: number }

export type UserSettings = Appearance & {
  newFeedUnreadDays: number
  articleOrder: ArticleOrder
  listDensity: ListDensity
  language: Locale | null
  swipeLeft: SwipeAction
  swipeRight: SwipeAction
  stepButtons: StepButtons
  stepButtonsPosition: StepButtonsPosition
  hasSmoothScroll: boolean
  marksReadOnScroll: boolean
  hasPullToRefresh: boolean
  timeStyle: TimeStyle
  showsUnreadOutside: boolean
  playbackSpeed: number
  keepsUnreadUntilHeard: boolean
  playsNextEpisode: boolean
}
