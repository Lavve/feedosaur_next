import {
  AUTO_INTERVALS,
  ERROR_BASE_INTERVAL_MS,
  MAX_INTERVAL_MS,
} from '@/constants/feeds'
import { MINUTE_MS } from '@/constants/time'

const MAX_JITTER = 0.1

/** Spreads the feeds out, so that they are not all fetched at the same time. */
const addJitter = (intervalMs: number) =>
  Math.round(intervalMs * (1 + Math.random() * MAX_JITTER))

type Wishes = {
  /** The shortest that a subscriber has chosen. */
  chosenMinutes: number | null
  /** Whether a subscriber has left it to the app. */
  hasAutomatic: boolean
  articlesPerWeek: number
}

/** The feed is shared, so the subscriber who wants it most often decides. */
export const getNextInterval = ({
  chosenMinutes,
  hasAutomatic,
  articlesPerWeek,
}: Wishes) => {
  const chosen = chosenMinutes === null ? null : chosenMinutes * MINUTE_MS
  if (chosen !== null && !hasAutomatic) {
    return chosen
  }
  const automatic = AUTO_INTERVALS.find(
    ({ minPerWeek }) => articlesPerWeek >= minPerWeek
  )
  return Math.min(
    chosen ?? Number.POSITIVE_INFINITY,
    addJitter(automatic?.intervalMs ?? MAX_INTERVAL_MS)
  )
}

export const getErrorInterval = (
  errorCount: number,
  retryAfterMs: number | null
) => {
  const backoff = Math.min(
    ERROR_BASE_INTERVAL_MS * 2 ** Math.min(errorCount - 1, 10),
    MAX_INTERVAL_MS
  )
  return addJitter(
    Math.max(backoff, Math.min(retryAfterMs ?? 0, MAX_INTERVAL_MS))
  )
}
