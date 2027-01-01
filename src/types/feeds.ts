import type { CategoryLook } from '@/types/categories'

export type FeedToFetch = {
  id: number
  url: string
  etag: string | null
  lastModified: string | null
  errorCount: number
}

export type ParsedItem = {
  guid: string | null
  url: string | null
  title: string | null
  author: string | null
  html: string | null
  images: string[]
  publishedAt: number | null
  raw: unknown
}

export type ParsedFeed = {
  title: string | null
  language: string | null
  siteUrl: string | null
  iconUrl: string | null
  items: ParsedItem[]
}

export type ArticleDraft = {
  guid: string
  url: string | null
  title: string
  author: string | null
  contentHtml: string | null
  imageUrl: string | null
  publishedAt: number | null
  fingerprint: string | null
  raw: string | null
}

export type PipelineContext = {
  item: ParsedItem
  baseUrl: string
}

export type ArticleStep = (
  draft: ArticleDraft,
  context: PipelineContext
) => ArticleDraft | null

export type FetchResult =
  | { status: 'unchanged' }
  | {
      status: 'fetched'
      body: string
      finalUrl: string
      feedUrl: string
      etag: string | null
      lastModified: string | null
    }

export type RefreshResult = {
  newArticles: number
  changedArticles: number
  unchanged: boolean
}

export type RefetchResult =
  RefreshResult | { error: string } | { isTooSoon: true }

export type LatestArticle = Pick<ArticleDraft, 'title' | 'publishedAt'>

export type FeedCandidate = {
  url: string
  title: string
  latestArticles: LatestArticle[]
  articleCount: number
  isSubscribed: boolean
}

export type FeedStatus = 'paused' | 'failing' | 'waiting' | 'quiet' | 'ok'

export type Subscription = {
  id: number
  title: string
  feedUrl: string
  siteUrl: string
  icon: string | null
  status: FeedStatus
  errorCode: string | null
  failingSince: number | null
  lastArticleAt: number | null
  unreadCount: number
}

export type SubscriptionGroup = CategoryLook & {
  category: number | 'none'
  name: string | null
  subscriptions: Subscription[]
}

export type ExportedFeed = {
  title: string
  category: string | null
  feedUrl: string
  siteUrl: string
}

export type OpmlFeed = {
  url: string
  title: string | null
  category: string | null
}

export type FindFeedState = {
  /** The address that the candidates were found at. */
  address?: string
  error?: string
  candidates?: FeedCandidate[]
}

export type AddFeedState = {
  error?: string
}

export type ImportResult = { added: number; existing: number; invalid: number }

export type ImportState = {
  error?: string
  result?: ImportResult
}

export type FetchStatus = {
  pending: number
  isWorkerRunning: boolean
}

export type FetchRun = { startedAt: number; total: number }

export type FetchOutcome = { newArticles: number; failed: number }

export type SubscriptionDetails = {
  id: number
  url: string
  feedSiteUrl: string
  customSiteUrl: string | null
  feedTitle: string
  customTitle: string | null
  category: string | null
  intervalMinutes: number | null
  /** Null = never. */
  readAfterDays: number | null
  isPaused: boolean
  fullArticles: { isOn: boolean; errorCode: string | null } | null
}

export type EditFeedState = {
  error?: string
}

export type SubscriptionChanges = Pick<
  SubscriptionDetails,
  | 'customTitle'
  | 'customSiteUrl'
  | 'category'
  | 'intervalMinutes'
  | 'readAfterDays'
> & {
  /** Only for a category that does not exist yet. */
  categoryLook?: CategoryLook
  /** Null = keeps what was chosen before. */
  hasFullArticles: boolean | null
}
