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

/** A new object every time, since an article can be heard again. */
export type HeardArticle = { id: number }

export type AudioTime = {
  current: number
  /** Null for a live stream, and before the file has been read. */
  total: number | null
}
