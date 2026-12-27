import { setTimeout as sleep } from 'node:timers/promises'
import { indexWaitingArticles } from '@/lib/db/articleSearch'

/** Small batches with pauses, so that the app never has to wait long to save something. */
const BATCH_SIZE = 50
const PAUSE_MS = 20

export const updateSearchIndex = async (signal: AbortSignal) => {
  while (!signal.aborted && indexWaitingArticles(BATCH_SIZE) > 0) {
    await sleep(PAUSE_MS)
  }
}
