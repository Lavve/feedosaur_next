import { getCategoryFilters } from '@/lib/db/articleLists'
import { getDb } from '@/lib/db/client'
import { countFailingFeeds } from '@/lib/db/subscriptions'
import type { Counts } from '@/types/articles'

const countSaved = (userId: number) => {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS count FROM article_states
       WHERE user_id = ? AND saved_at IS NOT NULL`
    )
    .get(userId)
  return Number(row?.count)
}

/** The numbers in the menu and on the categories. */
export const getCounts = (userId: number): Counts => ({
  categories: getCategoryFilters(userId),
  saved: countSaved(userId),
  failingFeeds: countFailingFeeds(userId),
})
