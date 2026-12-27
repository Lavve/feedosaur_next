import type { SWIPE_ACTIONS } from '@/constants/swipe'
import type { Locale } from '@/i18n/locales'
import type { ArticleOrder } from '@/types/articles'
import type { Appearance } from '@/types/theme'

export type SwipeAction = (typeof SWIPE_ACTIONS)[number]

export type UserSettings = Appearance & {
  newFeedUnreadDays: number
  articleOrder: ArticleOrder
  language: Locale | null
  swipeLeft: SwipeAction
  swipeRight: SwipeAction
  hasStepButtons: boolean
}
