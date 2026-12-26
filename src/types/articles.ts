export type ArticleView = 'unread' | 'all' | 'saved'

/** What a list shows. The same query is used for "Mark all read". */
export type ArticleQuery = {
  view: ArticleView
  /** A category, or 'none' for feeds without one. */
  category: number | 'none' | null
  subscriptionId: number | null
}

export type Article = {
  id: number
  title: string
  url: string | null
  author: string | null
  feedTitle: string
  /** Null for a saved article whose feed the user no longer follows. */
  category: number | 'none' | null
  imageUrl: string | null
  sortAt: number
  isRead: boolean
  isSaved: boolean
}

export type ArticlePage = {
  articles: Article[]
  /** Null when there is nothing more. */
  nextCursor: string | null
}

/** Null for articles without text. */
export type ArticleContents = Record<number, string | null>

export type ArticleChange = {
  isRead?: boolean
  isSaved?: boolean
}

export type ReadAllResult = {
  /** Used to undo. */
  batch: string
  count: number
}

export type CategoryFilter = {
  value: number | 'none'
  name: string
  unreadCount: number
}

export type Counts = {
  categories: CategoryFilter[]
  saved: number
  failingFeeds: number
}
