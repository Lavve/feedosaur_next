import { setImmediate as nextTurn } from 'node:timers/promises'
import {
  getCleanupSettings,
  isCleanupDue,
  removeOldArticles,
  saveCleanupTime,
} from '@/lib/db/cleanup'

/** Removes old articles, once a day. Continues the next time if stopped. */
export const cleanUpIfDue = async (signal: AbortSignal) => {
  if (!isCleanupDue()) {
    return
  }
  const settings = getCleanupSettings()
  let count = 0
  let batch = removeOldArticles(settings, 0)
  while (batch) {
    count += batch.count
    // Lets a stop signal through
    await nextTurn()
    if (signal.aborted) {
      return
    }
    batch = removeOldArticles(settings, batch.lastId)
  }
  saveCleanupTime()
  if (count > 0) {
    console.log(`Clean-up: removed ${count} old articles`)
  }
}
