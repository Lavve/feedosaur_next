import {
  AUTO_INTERVALS,
  ERROR_BASE_INTERVAL_MS,
  MAX_INTERVAL_MS,
} from '@/constants/feeds'

const MAX_JITTER = 0.1

/** Spreads the feeds out, so that they are not all fetched at the same time. */
const addJitter = (intervalMs: number) =>
  Math.round(intervalMs * (1 + Math.random() * MAX_JITTER))

export const getNextInterval = (
  chosenMinutes: number | null,
  articlesPerWeek: number
) => {
  if (chosenMinutes !== null) {
    return chosenMinutes * 60_000
  }
  const automatic = AUTO_INTERVALS.find(
    ({ minPerWeek }) => articlesPerWeek >= minPerWeek
  )
  return addJitter(automatic?.intervalMs ?? MAX_INTERVAL_MS)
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
