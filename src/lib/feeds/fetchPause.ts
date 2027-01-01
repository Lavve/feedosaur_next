import { FETCH_NOW_MIN_AGE_MS } from '@/constants/feeds'

const startedAt = new Map<number, number>()

/** False when someone has just asked for the feed, also if it is not done yet. */
export const startFetchNow = (feedId: number) => {
  const now = Date.now()
  if (now - (startedAt.get(feedId) ?? 0) < FETCH_NOW_MIN_AGE_MS) {
    return false
  }
  startedAt.set(feedId, now)
  return true
}
