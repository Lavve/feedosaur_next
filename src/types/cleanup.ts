export type CleanupSettings = {
  readDays: number | null
  unreadDays: number | null
  keptBackups: number | null
}

export type CleanupPreview = {
  articles: number
  backups: number
}
