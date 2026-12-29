import type { FetchRun } from '@/types/feeds'

const KEY = 'fetch-run'
const MAX_AGE_MS = 5 * 60 * 1000

export const keepFetchRun = (run: FetchRun | null) => {
  if (run) {
    sessionStorage.setItem(KEY, JSON.stringify(run))
  } else {
    sessionStorage.removeItem(KEY)
  }
}

export const getKeptFetchRun = (): FetchRun | null => {
  const text = sessionStorage.getItem(KEY)
  const run: FetchRun | null = text ? JSON.parse(text) : null
  return run && Date.now() - run.startedAt < MAX_AGE_MS ? run : null
}
