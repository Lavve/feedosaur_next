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
