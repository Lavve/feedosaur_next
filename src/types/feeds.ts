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
      etag: string | null
      lastModified: string | null
    }

export type RefreshResult = {
  newArticles: number
  changedArticles: number
  unchanged: boolean
}
