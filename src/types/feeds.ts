import type { CategoryLook } from '@/types/categories'

/** A row that the worker needs to fetch a feed. */
export type FeedToFetch = {
  id: number
  url: string
  etag: string | null
  lastModified: string | null
  errorCount: number
}

/** The same shape for every format: RSS, Atom, RDF and JSON Feed. */
export type ParsedItem = {
  guid: string | null
  url: string | null
  title: string | null
  author: string | null
  html: string | null
  /** Images named by the feed itself, best first. */
  images: string[]
  publishedAt: number | null
  raw: unknown
}

export type ParsedFeed = {
  title: string | null
  siteUrl: string | null
  iconUrl: string | null
  items: ParsedItem[]
}

/** An article on its way through the pipeline. */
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
  /** Relative links in the article start from here. */
  baseUrl: string
}

/** Returns the changed article, or null to leave it out. */
export type ArticleStep = (
  draft: ArticleDraft,
  context: PipelineContext
) => ArticleDraft | null

export type FetchResult =
  | { status: 'unchanged' }
  | {
      status: 'fetched'
      body: string
      /** Where the feed was found after redirects. */
      finalUrl: string
      /** The address to subscribe to: the new one if the feed has moved. */
      feedUrl: string
      etag: string | null
      lastModified: string | null
    }

export type RefreshResult = {
  newArticles: number
  changedArticles: number
  unchanged: boolean
}

/** A feed that was found, before the user has added it. */
export type FeedCandidate = {
  url: string
  title: string
  latestTitles: string[]
  articleCount: number
  isSubscribed: boolean
}

export type FeedStatus = 'paused' | 'failing' | 'waiting' | 'quiet' | 'ok'

export type Subscription = {
  id: number
  title: string
  icon: string | null
  status: FeedStatus
  /** Why the feed is failing. Shown with getFeedErrorText(). */
  errorCode: string | null
  failingSince: number | null
  lastArticleAt: number | null
  unreadCount: number
}

export type SubscriptionGroup = CategoryLook & {
  category: number | 'none'
  /** Null for feeds without a category. */
  name: string | null
  subscriptions: Subscription[]
}

export type OpmlFeed = {
  url: string
  title: string | null
  category: string | null
}

export type FindFeedState = {
  error?: string
  candidates?: FeedCandidate[]
}

export type AddFeedState = {
  error?: string
}

export type ImportState = {
  error?: string
  result?: { added: number; existing: number; invalid: number }
}

export type FetchStatus = {
  /** Feeds that the worker has not fetched yet. */
  pending: number
  isWorkerRunning: boolean
}

export type SubscriptionDetails = {
  id: number
  url: string
  feedSiteUrl: string
  /** The user's own choice of site. */
  customSiteUrl: string | null
  /** The name from the feed itself. */
  feedTitle: string
  /** The user's own name for it. */
  customTitle: string | null
  category: string | null
  /** Null = automatic. */
  intervalMinutes: number | null
  isPaused: boolean
  /** Null = the plugin is turned off. */
  fullArticles: { isOn: boolean; errorCode: string | null } | null
}

export type EditFeedState = {
  error?: string
}

export type SubscriptionChanges = Pick<
  SubscriptionDetails,
  'customTitle' | 'customSiteUrl' | 'category' | 'intervalMinutes'
> & {
  /** Null = keeps what was chosen before. */
  hasFullArticles: boolean | null
}
