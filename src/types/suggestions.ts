export type LinkedSite = {
  host: string
  feedCount: number
  articleCount: number
}

export type FeedSuggestion = LinkedSite & {
  title: string
  feedUrl: string
  /** The user has not opened the page with the suggestions since it came. */
  isNew: boolean
}

/** Without a title when the server has forgotten the site. */
export type HiddenSuggestion = { host: string; title: string | null }

/** The page that the suggestions were opened from. */
export type SuggestionsOrigin = 'feeds' | 'addFeed'
