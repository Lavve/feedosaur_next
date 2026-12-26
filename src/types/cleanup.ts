/** For the whole server, since all users share the articles. Null = never. */
export type CleanupSettings = {
  /** Days since the article was read. */
  readDays: number | null
  /** Days since the article came in. */
  unreadDays: number | null
}
