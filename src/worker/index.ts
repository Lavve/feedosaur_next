import { closeDb } from '@/lib/db/client'
import { checkFeed } from '@/worker/checkFeed'
import { cleanUpIfDue } from '@/worker/cleanUp'
import { refreshIcons } from '@/worker/icons'
import { runPlugins } from '@/worker/plugins'
import { runDueFeeds, runForever } from '@/worker/run'

const USAGE = `Usage:
  worker               Fetch feeds until stopped
  worker --once        Fetch the feeds that are due, clean up, then exit
  worker check <url>   Fetch and read one feed without saving anything`

const main = async () => {
  const [command, url] = process.argv.slice(2)
  if (command === 'check' && url) {
    process.exitCode = (await checkFeed(url)) ? 0 : 1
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
      const hasNews = await runDueFeeds(controller.signal)
      await runPlugins(hasNews, controller.signal)
      await refreshIcons(controller.signal)
      await cleanUpIfDue(controller.signal)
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
