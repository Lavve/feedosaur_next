import { setImmediate as nextTurn } from 'node:timers/promises'
import { removeAbandonedFeeds } from '@/lib/db/abandonedFeeds'
import { removeOldBackups } from '@/lib/db/backups'
import {
  getCleanupSettings,
  isCleanupDue,
  removeOldArticles,
  saveCleanupTime,
} from '@/lib/db/cleanup'
import { transaction } from '@/lib/db/client'

export const cleanUpIfDue = async (signal: AbortSignal) => {
  if (!isCleanupDue()) {
    return
  }
  const settings = getCleanupSettings()
  let count = 0
  let batch = removeOldArticles(settings, 0)
  while (batch) {
    count += batch.count
    await nextTurn()
    if (signal.aborted) {
      return
    }
    batch = removeOldArticles(settings, batch.lastId)
  }
  transaction(removeAbandonedFeeds)
  saveCleanupTime()
  if (count > 0) {
    console.log(`Clean-up: removed ${count} old articles`)
  }
  const backupCount = removeOldBackups(settings.keptBackups)
  if (backupCount > 0) {
    console.log(`Clean-up: removed ${backupCount} old backups`)
  }
}
