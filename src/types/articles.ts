import type { Attachment } from '@/types/attachments'
import type { CategoryLook } from '@/types/categories'
import type { JsonValue } from '@/types/plugins'

export type ArticleView = 'unread' | 'all' | 'saved' | 'search' | 'filter'

export type ArticleOrder = 'newest' | 'oldest'

export type ArticleQuery = {
  view: ArticleView
  category: number | 'none' | null
  subscriptionId: number | null
  order: ArticleOrder
  search?: string
  /** Only for the view of what a filter matches. */
  filterId?: number | null
}

export type Article = {
  id: number
  title: string
  url: string | null
  author: string | null
  feedTitle: string
  /** Empty = unknown, and not the same language as the app. For `lang`. */
  language: string
  feedIcon: string | null
  category: number | 'none' | null
  /** Null for a saved article from a feed that the user has left. */
  subscriptionId: number | null
  imageUrl: string | null
  excerpt: string | null
  sortAt: number
  isRead: boolean
  isSaved: boolean
  /** AI has summarized it for the user before. */
  hasSummary: boolean
  pluginData: Record<string, JsonValue>
}

/** A new object every time, so that going to the same article again counts. */
export type ArticleJump = Pick<Article, 'id'>

export type ArticlePage = {
  articles: Article[]
  endCursor: string | null
  hasMore: boolean
}

export type FoundArticles = {
  articles: Article[]
  /** All that match, also those that are left out. */
  count: number
}

export type ArticlePosition = Pick<Article, 'id' | 'sortAt'>

export type ArticleContent = {
  html: string | null
  attachments: Attachment[]
  /** Seconds into each sound that has been started, by its address. */
  audioPositions: Record<string, number>
  youTubeId: string | null
  /** Why it cannot be sent to AI. */
  noSummary: 'short' | 'private' | null
}

export type ArticleSummary = { text: string; isPartial: boolean }

/** Checking is before the user has confirmed, and is not shown in the article. */
export type ShownSummary = ArticleSummary | 'checking' | 'loading' | null

export type ArticleSummaryResult =
  { error: string } | { error: null; summary: ArticleSummary | null }

export type ArticleContents = Record<number, ArticleContent>

/** A list as it was when the user left it. */
export type KeptList = ArticlePage & {
  query: ArticleQuery
  contents: ArticleContents
  openId: number | null
  /** When the articles were loaded, and when the page around them was. */
  loadedAt: number
  pageLoadedAt: number
}

export type ArticleChange = {
  isRead?: boolean
  isSaved?: boolean
}

export type ReadAllResult = {
  batch: string
  count: number
}

export type CategoryFilter = CategoryLook & {
  value: number | 'none'
  name: string | null
  unreadCount: number
}

export type Counts = {
  categories: CategoryFilter[]
  saved: number
  failingFeeds: number
  unreadEvents: number
}
