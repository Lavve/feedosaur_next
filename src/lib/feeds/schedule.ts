import {
  AUTO_INTERVALS,
  ERROR_BASE_INTERVAL_MS,
  MAX_INTERVAL_MS,
} from '@/constants/feeds'
import { MINUTE_MS } from '@/constants/time'

const MAX_JITTER = 0.1

const addJitter = (intervalMs: number) =>
  Math.round(intervalMs * (1 + Math.random() * MAX_JITTER))

type Wishes = {
  chosenMinutes: number | null
  hasAutomatic: boolean
  articlesPerWeek: number
}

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
