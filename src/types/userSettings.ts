import type { SWIPE_ACTIONS } from '@/constants/swipe'
import type { STEP_BUTTONS, TIME_STYLES } from '@/constants/userSettings'
import type { Locale } from '@/i18n/locales'
import type { ArticleOrder } from '@/types/articles'
import type { Appearance } from '@/types/theme'

export type SwipeAction = (typeof SWIPE_ACTIONS)[number]

export type StepButtons = (typeof STEP_BUTTONS)[number]

export type TimeStyle = (typeof TIME_STYLES)[number]

export type TimeSettings = { timeStyle: TimeStyle; loadedAt: number }

export type UserSettings = Appearance & {
  newFeedUnreadDays: number
  articleOrder: ArticleOrder
  language: Locale | null
  swipeLeft: SwipeAction
  swipeRight: SwipeAction
  stepButtons: StepButtons
  hasSmoothScroll: boolean
  hasPullToRefresh: boolean
  timeStyle: TimeStyle
  showsUnreadOutside: boolean
}
