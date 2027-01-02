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
import { removeOldEvents } from '@/lib/db/events'
import { notifyAboutCleanup, reportProblem } from '@/lib/db/serverNotifications'
import { removeExpiredSessions } from '@/lib/db/sessions'
import { getDatabaseSize, getFreeDiskSpace } from '@/lib/db/storage'

const cleanUp = async (signal: AbortSignal) => {
  const settings = getCleanupSettings()
  let articles = 0
  let batch = removeOldArticles(settings, 0)
  while (batch) {
    articles += batch.count
    await nextTurn()
    if (signal.aborted) {
      return
    }
    batch = removeOldArticles(settings, batch.lastId)
  }
  transaction(removeAbandonedFeeds)
  removeExpiredSessions()
  removeOldEvents()
  saveCleanupTime()
  if (articles > 0) {
    console.log(`Clean-up: removed ${articles} old articles`)
  }
  const backups = removeOldBackups(settings.keptBackups)
  if (backups > 0) {
    console.log(`Clean-up: removed ${backups} old backups`)
  }
  const sizes = {
    databaseBytes: getDatabaseSize(),
    freeBytes: getFreeDiskSpace(),
  }
  transaction(() => notifyAboutCleanup({ articles, backups, ...sizes }))
}

export const cleanUpIfDue = async (signal: AbortSignal) => {
  if (!isCleanupDue()) {
    return
  }
  try {
    await cleanUp(signal)
  } catch (error) {
    console.error('The clean-up failed', error)
    const reason = error instanceof Error ? error.message : String(error)
    transaction(() => reportProblem({ code: 'cleanup', reason }))
  }
}
