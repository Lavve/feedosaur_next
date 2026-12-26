import type { Locale } from '@/i18n/locales'
import type { ArticleOrder } from '@/types/articles'

export type UserSettings = {
  /** Articles older than this count as read when a feed is added. */
  newFeedUnreadDays: number
  articleOrder: ArticleOrder
  /** Null = the language of the browser. */
  language: Locale | null
}
