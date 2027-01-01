import type { STORAGE_PARTS } from '@/constants/statistics'

export type StoragePart = (typeof STORAGE_PARTS)[number]

export type StorageUse = {
  measuredAt: number
  parts: Record<StoragePart, number>
}

export type FetchCounts = { fetched: number; withNew: number; failed: number }

export type FeedQueue = { count: number; longestMs: number }

export type DayCount = { day: number; count: number }

export type FeedInStatistics = {
  id: number
  title: string
  icon: string | null
  /** Null when the administrator does not follow the feed. */
  subscriptionId: number | null
}

export type FailingFeedInStatistics = FeedInStatistics & {
  errorCode: string | null
  failingSince: number | null
}

export type QuietFeedInStatistics = FeedInStatistics & { lastArticleAt: number }

export type BusyFeedInStatistics = FeedInStatistics & {
  count: number
  share: number
}
