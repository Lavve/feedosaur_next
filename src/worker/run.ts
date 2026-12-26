import { setTimeout as sleep } from 'node:timers/promises'
import { CLEANUP_CHECK_MS } from '@/constants/cleanup'
import {
  WORKER_CONCURRENCY,
  WORKER_HEARTBEAT_MS,
  WORKER_PAUSE_AFTER_ERROR_MS,
  WORKER_POLL_MS,
} from '@/constants/feeds'
import { setAppSetting, WORKER_HEARTBEAT_KEY } from '@/lib/db/appSettings'
import { getDueFeeds } from '@/lib/db/feeds'
import { refreshFeed } from '@/lib/feeds/refreshFeed'
import type { FeedToFetch } from '@/types/feeds'
import { hideCredentials } from '@/utils/urls'
import { cleanUpIfDue } from '@/worker/cleanUp'
import { refreshIcons } from '@/worker/icons'
import { runPlugins } from '@/worker/plugins'

const BATCH_SIZE = 1000

const refreshAndLog = async (feed: FeedToFetch) => {
  const url = hideCredentials(feed.url)
  try {
    const { newArticles, changedArticles } = await refreshFeed(feed)
    if (newArticles > 0 || changedArticles > 0) {
      console.log(`${url}: ${newArticles} new, ${changedArticles} changed`)
      return true
    }
  } catch (error) {
    // One feed must never stop the others. The reason is saved with the feed.
    const reason = error instanceof Error ? error.message : String(error)
    console.warn(`${url}: ${reason}`)
  }
  return false
}

/** Returns true when an article is new or has changed. */
export const runDueFeeds = async (signal: AbortSignal) => {
  const queue = getDueFeeds(BATCH_SIZE)
  let hasNews = false
  const work = async () => {
    for (
      let feed = queue.shift();
      feed && !signal.aborted;
      feed = queue.shift()
    ) {
      hasNews = (await refreshAndLog(feed)) || hasNews
    }
  }
  await Promise.all(Array.from({ length: WORKER_CONCURRENCY }, work))
  return hasNews
}

export const runForever = async (signal: AbortSignal) => {
  console.log('The worker is running')
  let lastHeartbeat = 0
  let nextCleanupCheck = 0
  /** Beside the feeds, which should never have to wait for an icon. */
  let icons: Promise<void> | null = null
  while (!signal.aborted) {
    let pause = WORKER_POLL_MS
    try {
      if (Date.now() - lastHeartbeat >= WORKER_HEARTBEAT_MS) {
        lastHeartbeat = Date.now()
        setAppSetting(WORKER_HEARTBEAT_KEY, lastHeartbeat)
      }
      const hasNews = await runDueFeeds(signal)
      await runPlugins(hasNews, signal)
      icons ??= refreshIcons(signal)
        .catch(error => console.error('The icons could not be fetched', error))
        .finally(() => {
          icons = null
        })
      if (Date.now() >= nextCleanupCheck) {
        // Set first, so that an error does not repeat every few seconds
        nextCleanupCheck = Date.now() + CLEANUP_CHECK_MS
        await cleanUpIfDue(signal)
      }
    } catch (error) {
      console.error('Something went wrong, trying again soon', error)
      pause = WORKER_PAUSE_AFTER_ERROR_MS
    }
    await sleep(pause, undefined, { signal }).catch(() => undefined)
  }
  await icons
  console.log('The worker has stopped')
}
