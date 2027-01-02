import { closeDb } from '@/lib/db/client'
import { checkForAppUpdateIfDue } from '@/worker/appUpdates'
import { checkFeed } from '@/worker/checkFeed'
import { cleanUpIfDue } from '@/worker/cleanUp'
import { checkFreeDiskSpace } from '@/worker/diskSpace'
import { findSuggestionsIfDue } from '@/worker/feedSuggestions'
import { refreshIcons } from '@/worker/icons'
import { checkForUpdates } from '@/worker/installedPlugins'
import { createNotifications, sendNotifications } from '@/worker/notifications'
import { runPlugins } from '@/worker/plugins'
import { runPluginTasks } from '@/worker/pluginTasks'
import { runDueFeeds, runForever } from '@/worker/run'
import { updateSearchIndex } from '@/worker/searchIndex'
import { measureStorageIfDue } from '@/worker/storage'
import { createSummaries } from '@/worker/summaries'
import { tryPlugin } from '@/worker/tryPlugin'

const USAGE = `Usage:
  worker               Fetch feeds until stopped
  worker --once        Fetch the feeds that are due, clean up, then exit
  worker check <url>   Fetch and read one feed without saving anything
  worker plugin <folder> <url>
                       Try a plugin on a feed without saving anything`

const main = async () => {
  const [command, url, feedUrl] = process.argv.slice(2)
  if (command === 'check' && url) {
    process.exitCode = (await checkFeed(url)) ? 0 : 1
    return
  }
  if (command === 'plugin' && url && feedUrl) {
    process.exitCode = (await tryPlugin(url, feedUrl)) ? 0 : 1
    return
  }
  if (command && command !== '--once') {
    console.error(USAGE)
    process.exitCode = 1
    return
  }

  const controller = new AbortController()
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => controller.abort())
  }
  try {
    if (command === '--once') {
      await runDueFeeds(controller.signal)
      await runPluginTasks(controller.signal)
      await runPlugins(controller.signal)
      await updateSearchIndex(controller.signal)
      await refreshIcons(controller.signal)
      await findSuggestionsIfDue(controller.signal)
      await cleanUpIfDue(controller.signal)
      await checkForUpdates(controller.signal)
      await checkForAppUpdateIfDue()
      measureStorageIfDue()
      checkFreeDiskSpace()
      createNotifications()
      await createSummaries(controller.signal)
      await sendNotifications(controller.signal)
    } else {
      await runForever(controller.signal)
    }
  } finally {
    closeDb()
  }
}

main().catch(error => {
  console.error('The worker stopped', error)
  process.exit(1)
})
