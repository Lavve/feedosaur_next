import type { Attachment } from '@/types/attachments'
import type { CategoryLook } from '@/types/categories'
import type { JsonValue } from '@/types/plugins'

export type ArticleView = 'unread' | 'all' | 'saved' | 'search'

export type ArticleOrder = 'newest' | 'oldest'

/** What a list shows. The same query is used for "Mark all read". */
export type ArticleQuery = {
  view: ArticleView
  /** A category, or 'none' for feeds without one. */
  category: number | 'none' | null
  subscriptionId: number | null
  /** From the user's settings, so it is never part of a page's address. */
  order: ArticleOrder
  /** What the user has written. Only used by the view 'search'. */
  search?: string
}

export type Article = {
  id: number
  title: string
  url: string | null
  author: string | null
  feedTitle: string
  /** The address of the feed's icon. */
  feedIcon: string | null
  /** Null for a saved article whose feed the user no longer follows. */
  category: number | 'none' | null
  imageUrl: string | null
  sortAt: number
  isRead: boolean
  isSaved: boolean
  /** What the plugins know about the article, by their ids. */
  pluginData: Record<string, JsonValue>
}

export type ArticlePage = {
  articles: Article[]
  /** The last article. Null when there are none. */
  endCursor: string | null
  hasMore: boolean
}

/** Enough to know where in a list an article belongs. */
export type ArticlePosition = Pick<Article, 'id' | 'sortAt'>

export type ArticleContent = {
  /** Null for articles without text. */
  html: string | null
  attachments: Attachment[]
  /** For an article that is a video, when the text has no player. */
  youTubeId: string | null
}

export type ArticleContents = Record<number, ArticleContent>

export type ArticleChange = {
  isRead?: boolean
  isSaved?: boolean
}

export type ReadAllResult = {
  /** Used to undo. */
  batch: string
  count: number
}

export type CategoryFilter = CategoryLook & {
  value: number | 'none'
  /** Null for feeds without a category. */
  name: string | null
  unreadCount: number
}

export type Counts = {
  categories: CategoryFilter[]
  saved: number
  failingFeeds: number
}
