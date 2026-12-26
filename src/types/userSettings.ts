import type { SWIPE_ACTIONS } from '@/constants/swipe'
import type { Locale } from '@/i18n/locales'
import type { ArticleOrder } from '@/types/articles'
import type { Appearance } from '@/types/theme'

export type SwipeAction = (typeof SWIPE_ACTIONS)[number]

export type UserSettings = Appearance & {
  /** Articles older than this count as read when a feed is added. */
  newFeedUnreadDays: number
  articleOrder: ArticleOrder
  /** Null = the language of the browser. */
  language: Locale | null
  swipeLeft: SwipeAction
  swipeRight: SwipeAction
}
