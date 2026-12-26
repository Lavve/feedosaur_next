import type { ArticleOrder } from '@/types/articles'

export type UserSettings = {
  /** Articles older than this count as read when a feed is added. */
  newFeedUnreadDays: number
  articleOrder: ArticleOrder
}
