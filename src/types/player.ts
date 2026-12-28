export type Track = {
  articleId: number
  url: string
  title: string
  feedTitle: string
  imageUrl: string | null
  /** From the feed, until the file itself has told. */
  seconds: number | null
  /** Where the user was when the article was loaded. */
  position: number
}

export type AudioTime = {
  current: number
  /** Null for a live stream, and before the file has been read. */
  total: number | null
}
